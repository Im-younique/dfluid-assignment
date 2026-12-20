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
npm run dev                  # 개발 서버 (/api가 없어 배경은 Picsum 대체 이미지 — Unsplash까지 보려면 npx vercel dev 또는 배포본)
npm run test:run             # 단위 테스트
npm run test:e2e             # E2E (Playwright, 접근성 axe 포함)
npm run check                # 타입·린트·포맷·단위 테스트·빌드·번들 비밀 값 검사
npm run check:all            # check + E2E + 하네스 자체 검증 + npm audit (제출 전)
npm run verify:harness       # 훅·검사 자체가 막을 것은 막고 통과시킬 것은 통과시키는지 확인 (하네스 수정 후)
```

기술: Vite + React + TypeScript, Tailwind CSS v4(디자인 토큰은 `src/index.css`의 `@theme`), React Hook Form, Vitest + Testing Library.

## 배포

- https://dfluid-assignment-ochre.vercel.app (Vercel, 배경 이미지는 서버리스 함수 `api/background.ts`가 Unsplash 키를 숨긴 채 호출)

## 구현 요약

| 요구사항                  | 구현                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 프로필 랜덤 배치       | 페이지를 열 때 한 번 Fisher–Yates로 섞음(`src/lib/shuffle.ts`)                                                                                                |
| R2 배경 이미지 고정       | Unsplash 랜덤 사진을 서버리스 함수로 받아 `localStorage`에 저장, 이후 방문은 저장값 사용. 실패하면 Picsum으로 대체하고 그것도 저장(같은 브라우저에서 안 바뀜) |
| R3 뉴스레터 폼 검증       | React Hook Form. 제출 시 첫 판정, 이후 입력마다 재판정. 기본·valid·invalid 시안 상태(254자 초과는 별도 문구), 성공은 `[Demo]` 토스트                          |
| R4 카드 데이터 + 필터 2개 | 카드 8개(대륙마다 최소 1개). 대륙 라디오 + 연도 범위 슬라이더(네이티브 range 2개), 결과 없음 화면과 초기화                                                    |

- 시안과 다르게 한 곳, 시도했다가 버린 것(슬라이더 A안·4핸들안 등)은 [docs/DECISIONS.md](docs/DECISIONS.md). 각 시도는 `feature/*` 브랜치에 남겨 두었습니다.
- 검사: 단위 테스트(Vitest), E2E와 접근성(Playwright + axe, WCAG 2.1 AA), 커밋 훅(포맷·린트·타입·테스트·비밀 값). Lighthouse 데스크톱 89·96·100·100(12/20, 3회 중 중앙값).
