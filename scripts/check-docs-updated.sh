#!/bin/sh
# 코드를 바꿨는데 작업 기록 문서가 빠졌는지 검사한다 (CLAUDE.md "작업하면서 바로 기록").
#
#   sh scripts/check-docs-updated.sh commit <커밋 메시지 파일>   — commit-msg 훅. 스테이징된 파일 기준
#   sh scripts/check-docs-updated.sh worktree                     — Claude Code Stop 훅(안내만, 막지 않음). 커밋 안 된 변경 기준
#
# 규칙
#   - 코드 = src/, api/, shared/, e2e/ 의 .ts/.tsx (테스트 포함)
#   - feat → docs/PLAN.md(0번 진행 상태) + docs/AI_LOG.md 를 같은 커밋에. 그 밖의 종류는 검사 안 함
#     (fix·refactor까지 강제하면 작은 수정마다 기록이 쌓여 제출 메모가 불어난다. AI가 틀려서 고친 건은 CLAUDE.md 규칙대로 직접 기록)
#   - worktree: 테스트가 아닌 코드가 바뀌었는데 AI_LOG가 그대로면 종료 1 + 안내 문구. Stop 훅은 이를 화면 안내로만 쓴다.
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
    *) exit 0 ;;
  esac
  files=$(git diff --cached --name-only --diff-filter=ACMRD)
elif [ "$mode" = "worktree" ]; then
  required="docs/AI_LOG.md"
  files=$(git status --porcelain -uall | awk '{ print $NF }')
  printf '%s\n' "$files" | grep -E '^(src|api|shared)/.*\.(ts|tsx)$' | grep -qvE '\.test\.tsx?$' || exit 0
else
  echo "사용법: $0 commit <메시지 파일> | worktree"; exit 1
fi

printf '%s\n' "$files" | grep -qE '^(src|api|shared|e2e)/.*\.(ts|tsx)$' || exit 0

missing=""
for doc in $required; do
  printf '%s\n' "$files" | grep -qx "$doc" || missing="$missing $doc"
done
[ -z "$missing" ] && exit 0

if [ "$mode" = "commit" ]; then
  echo "코드 변경 커밋($type)에 작업 기록이 빠짐:$missing"
  echo "함께 스테이징할 것:"
else
  echo "알림: 코드를 바꿨는데 작업 기록이 아직 없음:$missing — 기능 단위로 커밋할 때 함께:"
fi
guide
exit 1
