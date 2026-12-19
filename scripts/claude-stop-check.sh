#!/bin/sh
# Claude Code Stop 훅: AI가 작업을 끝내기 전에 타입 검사와 단위 테스트를 돌린다.
# 실패하면 exit 2 → 오류가 Claude에게 전달되어 고친 뒤에 끝낸다.
input=$(cat)
# 이미 이 훅 때문에 다시 작업 중이면 한 번 더 막지 않는다(무한 반복 방지)
[ "$(printf '%s' "$input" | jq -r '.stop_hook_active // false')" = "true" ] && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0

# 코드 변경이 없으면 건너뜀 (문서만 고친 경우 등)
git status --porcelain | grep -qE '\.(ts|tsx)$' || exit 0

out=$(npx tsc -b 2>&1) || { printf '타입 검사 실패:\n%s\n' "$(printf '%s' "$out" | tail -30)" >&2; exit 2; }
out=$(npx vitest run --passWithNoTests 2>&1) || { printf '단위 테스트 실패:\n%s\n' "$(printf '%s' "$out" | tail -40)" >&2; exit 2; }
exit 0
