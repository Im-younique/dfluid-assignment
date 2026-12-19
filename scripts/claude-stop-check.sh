#!/bin/sh
# Claude Code Stop 훅: AI가 작업을 끝내기 전에 바뀐 코드를 검사한다.
#   1) 바뀐 파일의 포맷·린트 — Bash(sed 등)로 고쳐 PostToolUse 훅을 거치지 않은 파일까지 잡는 안전망
#   2) 타입 검사 + 단위 테스트
#   3) 작업 기록 문서(AI_LOG) 갱신 여부 — 막지 않고 화면 안내만
# 1)·2)가 실패하면 exit 2 → 오류가 Claude에게 전달되어 고친 뒤에 끝낸다.
input=$(cat)
# 이미 이 훅 때문에 다시 작업 중이면 한 번 더 막지 않는다(무한 반복 방지)
[ "$(printf '%s' "$input" | jq -r '.stop_hook_active // false')" = "true" ] && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0

# 바뀐 파일 목록. -uall: 새 폴더 안의 새 파일도 폴더 단위가 아니라 파일 단위로 보여 준다.
changed=$(git status --porcelain -uall | awk '$1 != "D" { print $NF }')
code=$(printf '%s\n' "$changed" | grep -E '\.(ts|tsx|js)$' || true)
formattable=$(printf '%s\n' "$changed" | grep -E '\.(ts|tsx|js|json|css|md|html|yml)$' | grep -v '^docs/ref/' || true)

if [ -n "$formattable" ]; then
  out=$(printf '%s\n' "$formattable" | xargs npx prettier --check 2>&1) ||
    { printf '포맷 불일치 (npx prettier --write 로 고칠 것):\n%s\n' "$(printf '%s' "$out" | tail -20)" >&2; exit 2; }
fi
[ -z "$code" ] && exit 0

out=$(printf '%s\n' "$code" | xargs npx oxlint --deny-warnings 2>&1 && printf '%s\n' "$code" | xargs sh scripts/check-arbitrary-values.sh 2>&1) ||
  { printf '린트 실패:\n%s\n' "$(printf '%s' "$out" | tail -30)" >&2; exit 2; }
out=$(npx tsc -b 2>&1) || { printf '타입 검사 실패:\n%s\n' "$(printf '%s' "$out" | tail -30)" >&2; exit 2; }
out=$(npx vitest run --passWithNoTests 2>&1) || { printf '단위 테스트 실패:\n%s\n' "$(printf '%s' "$out" | tail -40)" >&2; exit 2; }
# 작업 기록은 막지 않고 화면에 안내만 한다(systemMessage). 강제는 커밋 훅 한 곳 — 턴마다 기록이 쌓이지 않게.
out=$(sh scripts/check-docs-updated.sh worktree 2>&1) || jq -n --arg m "$out" '{systemMessage: $m}'
exit 0
