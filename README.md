# dfluid-assignment

디플루이드 프론트엔드 개발자 과제 — 시안을 보고 3개 섹션으로 된 웹페이지 한 장을 구현합니다.

- 요구사항: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- 계획: [docs/PLAN.md](docs/PLAN.md)
- 코드 컨벤션·자동 검사: [docs/CONVENTIONS.md](docs/CONVENTIONS.md)
- 화면 문구 원문: [docs/CONTENT.md](docs/CONTENT.md) · 이미지·문구 출처: [docs/CREDITS.md](docs/CREDITS.md)
- 선택과 시도: [docs/DECISIONS.md](docs/DECISIONS.md) · AI 사용 기록: [docs/AI_LOG.md](docs/AI_LOG.md)

## 준비물

- Node 22 이상(`.nvmrc`), `jq`(Claude Code 훅·커밋 훅 스크립트에서 사용)
- Vercel CLI(`vercel dev`로 서버리스 함수까지 로컬 실행, 최초 1회 `vercel link`)

## 실행

```bash
npm install
cp .env.example .env.local   # UNSPLASH_ACCESS_KEY 입력
npm run dev                  # 개발 서버
npm run test:run             # 단위 테스트
npm run test:e2e             # E2E (Playwright, 접근성 axe 포함)
npm run check                # 타입·린트·포맷·단위 테스트·빌드·번들 비밀 값 검사
npm run check:all            # check + E2E + npm audit (제출 전)
npm run verify:harness       # 훅·검사 자체가 막을 것은 막고 통과시킬 것은 통과시키는지 확인 (하네스 수정 후)
```

기술: Vite + React + TypeScript, Tailwind CSS v4(디자인 토큰은 `src/index.css`의 `@theme`), React Hook Form, Vitest + Testing Library.

## 배포

(배포 후 URL 기재)
