# 디플루이드 프론트엔드 과제 — 에이전트 작업 지침

항상 한국어로 답한다. 이 저장소는 지원자의 **채용 과제**다. 마감 **2026-12-22(화) 00:17 KST**.

## 먼저 읽을 것

1. `docs/PLAN.md` **0번 "현재 상태와 다음 할 일"** — 어디까지 했고 다음에 무엇을 할지. 작업을 끝낼 때마다 갱신한다.
2. `docs/REQUIREMENTS.md` — 필수 4가지(R1~R4)와 디자인 명세. 레이아웃 값은 "Zeplin 레이어 실측" 표의 **적용** 열을 따른다.
3. `docs/DECISIONS.md` — 확정된 결정과 이유. PLAN과 다르면 DECISIONS가 우선이고, 어긋난 곳을 고친다.
4. `docs/CONVENTIONS.md` — 코드 컨벤션(클린·보안·성능·접근성)과 자동 검사. **코드를 쓰기 전에 읽고 따른다.**
5. `docs/CONTENT.md` — 화면 문구 원문(Zeplin). 데이터·문구는 여기서 가져온다.
6. `docs/ref/`(로컬 전용, .gitignore — 개인정보·게스트 계정 포함이라 공개 저장소에 올리지 않음) — 원문(recruit_page.txt, spec_page.txt, submit_page.txt), 시안(design-full.png), 에셋(assets_unzipped/)

## 원칙

- **지원자가 면접에서 모든 코드를 설명하고 즉석 수정할 수 있어야 한다.** 과한 추상화·불필요한 라이브러리 금지, 파일당 책임 하나, 이름은 명확하게.
- 결정은 지원자와 확정한다. 작업에 걸린 `docs/PLAN.md` 5번 "열린 결정"이 있으면 먼저 물어보고 시작한다. 문서에 없는 결정이 필요하면 추측하지 말고 묻고, 답을 DECISIONS.md에 기록한다.
- **모든 선택과 이유를 `docs/DECISIONS.md`에, AI 사용 내역(무엇을 맡겼고, AI가 틀린 점·지원자가 직접 고친 점)을 `docs/AI_LOG.md`에 작업하면서 바로 기록한다.** 제출 메모 2개가 여기서 나온다. 기능 단위로 `docs/PLAN.md` 0번 진행 상태도 갱신한다. 기록은 코드와 **같은 커밋**에 넣는다 — `feat` 커밋에 PLAN·AI_LOG가 빠지면 커밋 훅(`scripts/check-docs-updated.sh`)이 막고, 작업 종료 전에는 화면 안내만 나온다. 기록은 기능 단위로 한 줄씩(턴마다 쓰지 않음 — 제출 메모 분량 한도).
- 명세 값(폰트·색·간격)은 토큰 한 곳(`src/index.css` `@theme`)에 정의하고 하드코딩하지 않는다.
- 작업을 끝냈다고 말하기 전에 `npm run check`(타입·린트·포맷·테스트·빌드)를 통과시킨다. 파일 수정 시 포맷·린트, 작업 종료 전 타입·테스트는 Claude Code 훅이 자동 실행한다(`.claude/settings.json`).
- **소스·문서 파일 수정은 Edit/Write 도구로 한다.** Bash(sed, heredoc)로 고치면 수정 훅을 거치지 않는다(종료 전 훅이 포맷·린트를 다시 확인하지만 늦게 잡힌다).
- 예외 처리(API 실패·rate limit·localStorage 불가·결과 없음)와 접근성(키보드·aria·포커스·대비)이 평가 항목이다.
- 에셋은 `docs/ref/assets_unzipped/`에서 `public/images/`로 복사해 사용한다(디플루이드 제공 에셋).
- API 키는 `.env.local`(커밋 금지). `.env.example`만 커밋.
- 커밋·푸시·저장소 공개·배포·과제 제출은 지원자에게 확인받고 한다. 제출 폼(https://recruit.dfluid.kr/ STEP 04)은 지원자가 직접 누르거나 명시적 승인 후에만.
- Zeplin/Figma 시안은 보기 전용 — 스크린을 수정·삭제하지 않는다.

## 지원자 배경 (구현 스타일 참고)

React·Next.js·TypeScript·TanStack Query·Tailwind CSS·MUI·Storybook·Vitest·Playwright 실무 사용. Vercel 배포 경험.
