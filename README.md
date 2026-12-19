# dfluid-assignment

디플루이드 프론트엔드 개발자 과제 — 시안을 보고 3개 섹션으로 된 웹페이지 한 장을 구현합니다.

- 요구사항: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- 계획: [docs/PLAN.md](docs/PLAN.md)
- 선택과 시도: [docs/DECISIONS.md](docs/DECISIONS.md) · AI 사용 기록: [docs/AI_LOG.md](docs/AI_LOG.md)

## 실행

```bash
npm install
cp .env.example .env.local   # UNSPLASH_ACCESS_KEY 입력
npm run dev                  # 개발 서버
npm run test:run             # 단위 테스트
npm run build                # 타입 검사 + 빌드
```

기술: Vite + React + TypeScript, Tailwind CSS v4(디자인 토큰은 `src/index.css`의 `@theme`), React Hook Form, Vitest + Testing Library.

## 배포

(배포 후 URL 기재)
