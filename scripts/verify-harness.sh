#!/bin/sh
# 하네스 자체 검증: 모든 훅·검사가 "막아야 할 것은 막고, 통과해야 할 것은 통과"하는지 한 번에 확인한다.
# 실제 작업 트리·스테이징은 건드리지 않는다 — 임시 git worktree(현재 변경 포함)에서 실행하고 끝나면 지운다.
#   npm run verify:harness
set -u
ROOT=$(git rev-parse --show-toplevel)
WT=$(mktemp -d)/wt
# 커밋 전 수정(스테이징 포함)까지 검증하도록, 현재 변경을 담은 임시 커밋을 만든다(stash 목록에는 남지 않음). 변경이 없으면 HEAD.
REV=$(git -C "$ROOT" stash create)
git -C "$ROOT" worktree add -q --detach "$WT" "${REV:-HEAD}"
ln -s "$ROOT/node_modules" "$WT/node_modules"
trap 'git -C "$ROOT" worktree remove --force "$WT" >/dev/null 2>&1' EXIT
cd "$WT" || exit 1

pass=0
fail=0
# expect <기대 종료 코드> <설명> <명령...>
expect() {
  want=$1; label=$2; shift 2
  "$@" >/dev/null 2>&1
  got=$?
  if [ "$got" = "$want" ]; then pass=$((pass + 1)); printf '  ✓ %s\n' "$label"
  else fail=$((fail + 1)); printf '  ✗ %s (기대 %s, 실제 %s)\n' "$label" "$want" "$got"; fi
}
reset() { git reset -q --hard HEAD; git clean -qfd -e node_modules; }
stop_hook() { echo '{"stop_hook_active":false}' | CLAUDE_PROJECT_DIR="$WT" sh scripts/claude-stop-check.sh; }
post_edit() { echo "{\"tool_input\":{\"file_path\":\"$WT/$1\"}}" | CLAUDE_PROJECT_DIR="$WT" sh scripts/claude-post-edit.sh; }
msg() { printf '%s\n' "$1" > "$WT/.msg"; }

echo "[1] 수정 후 훅 (PostToolUse)"
mkdir -p src/lib
printf 'export const a   =  1\n' > src/lib/a.ts
expect 0 "정상 파일 통과" post_edit src/lib/a.ts
expect 0 "포맷 자동 수정됨" grep -qx 'export const a = 1;' src/lib/a.ts
printf 'export const a: any = 1\n' > src/lib/a.ts
expect 2 "린트 위반(any) 차단" post_edit src/lib/a.ts
reset

echo "[2] 종료 전 훅 (Stop)"
expect 0 "변경 없음 통과" stop_hook
mkdir -p src/lib && printf "export const a: number = 'x';\n" > src/lib/a.ts
expect 2 "새 폴더 안 타입 오류 차단" stop_hook
printf 'export const a   = 1\n' > src/lib/a.ts
expect 2 "포맷 깨짐 차단(Bash 수정 대비)" stop_hook
printf 'export const A = () => <div className="mt-[120px]" />;\n' > src/lib/a.tsx; rm src/lib/a.ts
expect 2 "Tailwind 임의 값 차단" stop_hook
rm src/lib/a.tsx && printf 'export const a = 1;\n' > src/lib/a.ts
expect 0 "코드 변경 + AI_LOG 없음은 막지 않음" stop_hook
expect 0 "… 대신 화면 안내(systemMessage) 출력" sh -c "stop_out=\$(echo '{\"stop_hook_active\":false}' | CLAUDE_PROJECT_DIR='$WT' sh scripts/claude-stop-check.sh); printf '%s' \"\$stop_out\" | jq -e '.systemMessage'"
echo '| x |' >> docs/AI_LOG.md && npx prettier --write docs/AI_LOG.md >/dev/null # 실제로는 수정 훅이 정렬해 줌
expect 0 "코드 변경 + AI_LOG 있으면 안내 없음" sh -c "[ -z \"\$(echo '{\"stop_hook_active\":false}' | CLAUDE_PROJECT_DIR='$WT' sh scripts/claude-stop-check.sh)\" ]"
reset
mkdir -p src/lib && printf "import { it } from 'vitest';\n\nit('ok', () => {});\n" > src/lib/a.test.ts
expect 0 "테스트만 변경은 안내 없음" sh -c "[ -z \"\$(echo '{\"stop_hook_active\":false}' | CLAUDE_PROJECT_DIR='$WT' sh scripts/claude-stop-check.sh)\" ]"
expect 0 "재진입(stop_hook_active) 통과" sh -c "echo '{\"stop_hook_active\":true}' | CLAUDE_PROJECT_DIR='$WT' sh scripts/claude-stop-check.sh"
reset

echo "[3] 커밋 메시지 형식"
msg 'bad message';        expect 1 "형식 없는 메시지 차단" sh scripts/check-commit-msg.sh .msg
msg 'feat: 기능';          expect 0 "feat: 통과" sh scripts/check-commit-msg.sh .msg
msg 'Init: 설정';          expect 0 "Init: 통과" sh scripts/check-commit-msg.sh .msg

echo "[4] 작업 기록 동반 (commit-msg)"
mkdir -p src/lib && printf 'export const a = 1\n' > src/lib/a.ts && git add src/lib/a.ts
msg 'feat: 코드만';  expect 1 "feat + 문서 없음 차단" sh scripts/check-docs-updated.sh commit .msg
msg 'fix: 코드만';   expect 0 "fix 면제(작은 수정마다 기록 강제 안 함)" sh scripts/check-docs-updated.sh commit .msg
msg 'test: 테스트';  expect 0 "test 면제" sh scripts/check-docs-updated.sh commit .msg
echo '| x |' >> docs/AI_LOG.md && git add docs/AI_LOG.md
msg 'feat: 코드+로그'; expect 1 "feat + PLAN 없음 차단" sh scripts/check-docs-updated.sh commit .msg
echo '' >> docs/PLAN.md && git add docs/PLAN.md
msg 'feat: 전부';    expect 0 "feat + PLAN + AI_LOG 통과" sh scripts/check-docs-updated.sh commit .msg
reset

echo "[5] 비밀 값·개인정보 (pre-commit)"
# 가짜 키·이메일은 printf로 실행할 때 조립한다 — 이 파일 원문이 비밀 값 검사에 걸리지 않게.
mkdir -p src/lib
printf 'const UNSPLASH_ACCESS_%s = "%s"\n' KEY abcdEFGH1234ijklMNOP5678 > src/lib/k.ts && git add src/lib/k.ts
expect 1 "API 키 형태 차단" sh scripts/check-secrets.sh
reset; mkdir -p src/lib
printf "const e = '%s@%s'\n" john gmail.com > src/lib/e.ts && git add src/lib/e.ts
expect 1 "실제 도메인 이메일 차단" sh scripts/check-secrets.sh
reset; mkdir -p src/lib
printf "const e = 'user@example.com'\n" > src/lib/e.ts && git add src/lib/e.ts
expect 0 "예약 도메인 이메일 통과" sh scripts/check-secrets.sh
reset
printf 'X=1\n' > .env.production && git add -f .env.production
expect 1 ".env 파일 차단" sh scripts/check-secrets.sh
reset

echo "[6] Tailwind 임의 값"
mkdir -p src/lib
printf 'export const A = () => <div className="max-w-title line-clamp-6 aspect-card-image" />\n' > src/lib/ok.tsx
expect 0 "토큰·기본 유틸 통과" sh scripts/check-arbitrary-values.sh src/lib/ok.tsx
printf 'export const B = () => <div className={`p-4 ${x ? "bg-[#fff]" : ""}`} />\n' > src/lib/ng.tsx
expect 1 "조건부 클래스 안 임의 값 차단" sh scripts/check-arbitrary-values.sh src/lib/ng.tsx
reset

echo "[7] 번들 비밀 값"
mkdir -p dist && printf 'ok\n' > dist/a.js
printf 'TEST_API_%s=%s\n' KEY abcdefgh12345678 > .env.production.local
expect 0 "번들에 키 없음 통과" sh scripts/check-bundle-secrets.sh
printf 'const k="abcdefgh12345678"\n' > dist/b.js
expect 1 "번들에 키 포함 차단" sh scripts/check-bundle-secrets.sh
rm -rf dist .env.production.local

echo "[8] 설치 스크립트 (.git 없는 Vercel 빌드 환경)"
NOGIT=$(mktemp -d)
expect 0 "prepare가 .git 없이 실패하지 않음" sh -c "cd '$NOGIT' && $(node -p "require('$WT/package.json').scripts.prepare")"
rm -rf "$NOGIT"

echo "[9] 설정 파일"
expect 0 ".claude/settings.json JSON 유효" jq -e '.hooks.PostToolUse and .hooks.Stop' .claude/settings.json
expect 0 "vercel.json CSP 존재" jq -e '.headers[0].headers[] | select(.key == "Content-Security-Policy")' vercel.json

echo
echo "결과: 통과 $pass · 실패 $fail"
[ "$fail" -eq 0 ]
