#!/bin/sh
# 커밋 메시지 첫 줄이 "type: 요약" 형식인지 검사한다 (docs/CONVENTIONS.md 10번).
first=$(head -n 1 "$1")
case "$first" in
  Merge*|Revert*|fixup!*|squash!*) exit 0 ;;
esac
if ! printf '%s' "$first" | grep -qE '^(Init|feat|fix|refactor|test|docs|chore|style|perf)(\([a-z0-9-]+\))?: .+'; then
  echo "커밋 메시지 형식 오류: \"$first\""
  echo "형식: type: 요약 (type = Init|feat|fix|refactor|test|docs|chore|style|perf)"
  exit 1
fi
