#!/bin/sh
# 빌드 결과(dist/)에 .env* 파일의 비밀 값이 들어갔는지 검사한다 (VITE_ 접두 실수 방지).
# 값 자체는 출력하지 않는다.
[ -d dist ] || { echo "dist/가 없음 — 먼저 빌드"; exit 1; }
leaked=0
tmp=$(mktemp)
for envfile in .env .env.local .env.production .env.production.local; do
  [ -f "$envfile" ] || continue
  grep -E '^[A-Z0-9_]*(KEY|SECRET|TOKEN|PASSWORD)[A-Z0-9_]*=' "$envfile" | while IFS='=' read -r name value; do
    value=$(printf '%s' "$value" | sed -e 's/^["'\'']//' -e 's/["'\'']$//')
    [ ${#value} -lt 8 ] && continue
    if grep -rqF -- "$value" dist; then echo "LEAK $name ($envfile)"; fi
  done
done > "$tmp"
if [ -s "$tmp" ]; then
  echo "빌드 결과에 비밀 값이 포함됨:"; cat "$tmp"; leaked=1
fi
rm -f "$tmp"
[ $leaked -eq 0 ] && echo "번들 비밀 값 검사 통과"
exit $leaked
