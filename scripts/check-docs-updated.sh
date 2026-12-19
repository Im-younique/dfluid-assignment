#!/bin/sh
# 코드를 바꿨는데 작업 기록 문서가 빠졌는지 검사한다 (CLAUDE.md "작업하면서 바로 기록").
#
#   sh scripts/check-docs-updated.sh commit <커밋 메시지 파일>   — commit-msg 훅. 스테이징된 파일 기준
#   sh scripts/check-docs-updated.sh worktree                     — Claude Code Stop 훅. 커밋 안 된 변경 기준
#
# 규칙
#   - 코드 = src/, api/, e2e/ 의 .ts/.tsx (테스트 포함)
#   - feat           → docs/PLAN.md(0번 진행 상태) + docs/AI_LOG.md
#   - fix·refactor·perf → docs/AI_LOG.md
#   - test·style·chore·docs·Init·Merge 등 → 검사 안 함
#   - worktree(종료 전): 커밋 종류를 아직 모르므로 모든 코드 커밋에 공통인 AI_LOG만 요구하고 PLAN은 안내.
#     테스트 파일(*.test.ts(x), e2e/)만 바뀌었으면 검사 안 함 — 커밋 훅의 test 면제와 맞춤.
#   - 새 결정이 있었는지는 기계가 알 수 없으므로 안내만 한다(docs/DECISIONS.md).
mode=$1

guide() {
  echo "  - docs/PLAN.md 0번 \"현재 상태와 다음 할 일\" 표 갱신 (feat)"
  echo "  - docs/AI_LOG.md 한 줄: AI에 맡긴 것 / AI가 틀렸거나 지원자가 고친 것"
  echo "  - 새로 정한 것이 있으면 docs/DECISIONS.md (결정 / 이유 / 버린 대안)"
}

if [ "$mode" = "commit" ]; then
  first=$(head -n 1 "$2")
  type=$(printf '%s' "$first" | sed -nE 's/^([A-Za-z]+)(\([a-z0-9-]+\))?: .*/\1/p')
  case "$type" in
    feat) required="docs/PLAN.md docs/AI_LOG.md" ;;
    fix | refactor | perf) required="docs/AI_LOG.md" ;;
    *) exit 0 ;;
  esac
  files=$(git diff --cached --name-only --diff-filter=ACMRD)
elif [ "$mode" = "worktree" ]; then
  required="docs/AI_LOG.md"
  files=$(git status --porcelain -uall | awk '{ print $NF }')
  printf '%s\n' "$files" | grep -E '^(src|api)/.*\.(ts|tsx)$' | grep -qvE '\.test\.tsx?$' || exit 0
else
  echo "사용법: $0 commit <메시지 파일> | worktree"; exit 1
fi

printf '%s\n' "$files" | grep -qE '^(src|api|e2e)/.*\.(ts|tsx)$' || exit 0

missing=""
for doc in $required; do
  printf '%s\n' "$files" | grep -qx "$doc" || missing="$missing $doc"
done
[ -z "$missing" ] && exit 0

if [ "$mode" = "commit" ]; then
  echo "코드 변경 커밋($type)에 작업 기록이 빠짐:$missing"
  echo "함께 스테이징할 것:"
else
  echo "코드를 바꿨는데 작업 기록이 아직 없음:$missing"
  echo "작업을 마치기 전에:"
fi
guide
exit 1
