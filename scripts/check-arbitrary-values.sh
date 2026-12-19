#!/bin/sh
# Tailwind 임의 값(예: p-[120px], text-[#18a0fb], aspect-[360/227])을 막는다 (docs/CONVENTIONS.md 5. 스타일).
# 명세 값은 src/index.css @theme 토큰으로만 쓴다. 인자가 없으면 src 전체를 검사.
if [ $# -eq 0 ]; then
  set -- $(find src -name '*.tsx' -o -name '*.ts' | grep -v '\.test\.')
fi
hits=$(grep -nHE '(^|[[:space:]"'\''`{])!?-?[a-z][a-z0-9:-]*-\[[^]]+\]' "$@" 2>/dev/null | grep -v '\.test\.' || true)
if [ -n "$hits" ]; then
  echo "Tailwind 임의 값 사용 — src/index.css @theme에 토큰을 추가하고 토큰 이름으로 쓸 것:"
  echo "$hits"
  exit 1
fi
