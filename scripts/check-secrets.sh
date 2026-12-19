#!/bin/sh
# 커밋 직전 스테이징된 내용에 비밀 값·개인정보가 섞였는지 검사한다 (docs/CONVENTIONS.md "보안").
set -e

# 1) 올리면 안 되는 파일
blocked=$(git diff --cached --name-only --diff-filter=ACM | grep -E '(^|/)\.env($|\.)|^docs/ref/' | grep -v '\.env\.example$' || true)
if [ -n "$blocked" ]; then
  echo "커밋 금지 파일이 스테이징됨:"; echo "$blocked"; exit 1
fi

# 2) 추가된 줄에 키·토큰·이메일처럼 보이는 값
added=$(git diff --cached -U0 --diff-filter=ACM -- . ':(exclude)package-lock.json' ':(exclude)scripts/check-secrets.sh' | grep '^+' | grep -v '^+++' || true)
hits=$(printf '%s\n' "$added" | grep -nE \
  -e '(ACCESS_KEY|SECRET|TOKEN|PASSWORD|API_KEY)[A-Z_]*[[:space:]]*[:=][[:space:]]*["'\'']?[A-Za-z0-9_\-]{16,}' \
  -e 'Client-ID [A-Za-z0-9_\-]{16,}' \
  -e '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(com|net|io|kr|co\.kr|org)' \
  | grep -vE 'noreply@anthropic\.com|email@domain\.com|example\.(com|org)' || true)
if [ -n "$hits" ]; then
  echo "비밀 값 또는 이메일로 보이는 내용이 있음. 확인 후 다시 커밋:"; echo "$hits"
  echo "테스트용 이메일은 예약 도메인(example.com/.org/.net)을 쓴다 — 실제 주소처럼 보이는 값이 섞이지 않게"; exit 1
fi
