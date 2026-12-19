#!/bin/sh
# Claude Code PostToolUse 훅: 에이전트가 파일을 수정하면 바로 포맷하고 린트한다.
# 린트 실패 시 exit 2 → 오류 내용이 Claude에게 전달되어 즉시 고치게 한다.
file=$(jq -r '.tool_response.filePath // .tool_input.file_path // empty')
[ -z "$file" ] && exit 0
case "$file" in
  */node_modules/*|*/dist/*|*/docs/ref/*) exit 0 ;;
esac
cd "$CLAUDE_PROJECT_DIR" || exit 0

case "$file" in
  *.ts|*.tsx|*.js|*.json|*.css|*.md|*.html|*.yml)
    npx prettier --write --log-level warn "$file" >&2 || exit 2 ;;
esac
case "$file" in
  *.ts|*.tsx|*.js)
    out=$(npx oxlint --deny-warnings "$file" 2>&1) || { echo "$out" >&2; exit 2; } ;;
esac
exit 0
