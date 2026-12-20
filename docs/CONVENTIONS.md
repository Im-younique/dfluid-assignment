# 코드 컨벤션

> 목표: **면접에서 한 줄씩 설명할 수 있는 코드.** 클린 · 시큐어 · 성능 순으로 고려하되, 셋이 부딪히면 "읽기 쉬운 쪽"을 고르고 이유를 `docs/DECISIONS.md`에 남긴다.
> 사람이 쓰든 AI가 쓰든 같은 규칙. 자동 검사로 막을 수 있는 것은 도구가 막고(아래 "자동 검사"), 도구가 못 잡는 것만 이 문서로 지킨다.
> 🔶 표시는 기본값으로 정해 두었지만 지원자 확인이 필요한 항목.

## 1. 자동 검사 (하네스)

| 언제                  | 무엇                                                                                                                                                                                                          | 설정                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| AI가 파일을 수정할 때 | Prettier 포맷 → oxlint. 린트 실패 시 오류가 AI에게 돌아가 즉시 고침                                                                                                                                           | `.claude/settings.json` PostToolUse → `scripts/claude-post-edit.sh`                                        |
| AI가 작업을 끝내기 전 | 바뀐 파일 포맷·린트(새 폴더 포함), 타입 검사, 단위 테스트, 실패하면 AI가 고친 뒤에 끝냄. 작업 기록(AI_LOG)이 그대로면 **막지 않고 화면 안내만**                                                               | `.claude/settings.json` Stop → `scripts/claude-stop-check.sh`, `scripts/check-docs-updated.sh`             |
| 커밋 직전             | 바뀐 파일 포맷·린트·임의 값, 타입 검사, 관련 테스트, 화면 코드가 바뀌면 E2E(콘솔 오류·axe 접근성, 약 3초), 비밀 값·개인정보 검사, 커밋 메시지 형식, **작업 기록 동반 여부**(`feat` 커밋에만 PLAN·AI_LOG 필수) | `lefthook.yml`, `scripts/check-secrets.sh`, `scripts/check-commit-msg.sh`, `scripts/check-docs-updated.sh` |
| 손으로 확인할 때      | `npm run check` = 타입 → 린트 → 포맷 확인 → 단위 테스트 → 빌드 → 번들 비밀 값 검사                                                                                                                            | `package.json`, `scripts/check-bundle-secrets.sh`                                                          |
| 하네스를 고친 뒤      | `npm run verify:harness` = 위 훅·검사가 막을 것은 막고 통과시킬 것은 통과시키는지 임시 작업 트리에서 실행(실제 작업 트리 무관)                                                                                | `scripts/verify-harness.sh`                                                                                |
| 제출 전 최종 확인     | `npm run check:all` = `check` + E2E(접근성 axe 포함) + `verify:harness`(훅·검사 자체 검증) + `npm audit`(배포 의존성, high 이상)                                                                              | `package.json`                                                                                             |

- 린트 경고도 실패로 본다(`--deny-warnings`). 규칙을 끄고 싶으면 그 줄에 `// oxlint-disable-next-line 규칙명 -- 이유`를 남긴다. 이유 없는 비활성화 금지.
- 커밋 훅 건너뛰기(`LEFTHOOK=0`, `--no-verify`)는 쓰지 않는다.

## 2. 파일·이름

- 폴더 구조는 `docs/PLAN.md` 1번. `sections/`(페이지 섹션) → `components/`(재사용 UI) → `hooks/`(상태 로직) → `lib/`(순수 함수) → `data/`(정적 데이터). 서버·브라우저 공용은 루트 `shared/`.
- **파일 하나에 책임 하나.** 컴포넌트 파일은 그 컴포넌트 하나만 default export.
- 이름:
  - 컴포넌트 파일·이름: `PascalCase` (`ProfileCard.tsx`)
  - 훅: `useCamelCase` (`usePersistentBackground.ts`)
  - 함수·변수: `camelCase`, 불리언은 `is/has/can` 접두 (`isValid`, `hasResults`)
  - 상수: `UPPER_SNAKE_CASE` (`YEAR_MIN`, `STORAGE_KEY`)
  - 타입: `PascalCase`, 접미사 없이 (`Place`, `Continent`)
- 이벤트 핸들러: props는 `onXxx`, 내부 함수는 `handleXxx`.
- 테스트 파일은 대상 옆에 `*.test.ts(x)`.
- import 경로 별칭(`@/`)은 쓰지 않고 상대 경로 사용 — 프로젝트가 작아 충분(지원자 결정).

## 3. React

- **컴포넌트: 화살표 함수 + default export** (지원자 결정)
  ```tsx
  type ProfileCardProps = { profile: Profile };

  const ProfileCard = ({ profile }: ProfileCardProps) => {
    return <article>…</article>;
  };

  export default ProfileCard;
  ```
- 훅·유틸·상수·타입은 named export (`export const shuffle = …`). default export는 컴포넌트만.
- props 타입은 컴포넌트 바로 위에 `type XxxProps`로 선언.
- 상태는 쓰는 곳 가장 가까이에 둔다. 전역 상태·Context는 필요해질 때까지 만들지 않는다.
- 계산으로 얻을 수 있는 값은 state로 두지 않는다(필터 결과는 `places`와 필터 값에서 매번 계산).
- `useEffect`는 외부 시스템(fetch, localStorage, 이벤트 구독)과 동기화할 때만. 정리 함수(abort, removeEventListener)를 빠뜨리지 않는다.
- `StrictMode`의 effect 두 번 실행은 **개발 모드에서만** 일어나고 배포 빌드는 한 번 실행된다. 그래도 개발/배포를 나누는 분기(`import.meta.env.DEV`)나 StrictMode 제거로 피하지 않는다 — 테스트한 코드와 배포되는 코드가 달라지고, StrictMode가 드러내려는 정리 함수 누락을 숨기기 때문.
  - 같은 외부 요청은 환경과 상관없이 한 번만: 진행 중인 요청(Promise)을 모듈에 보관해 다시 부르면 재사용한다.
  - 정리 함수에서는 "언마운트 뒤 상태 갱신"만 막는다(무시 플래그 또는 AbortController). 클라이언트에서 abort해도 이미 나간 요청은 서버에 도달할 수 있어, abort만으로는 호출 횟수를 줄이지 못한다.
- 리스트 `key`는 데이터의 `id`. 배열 인덱스 금지(린트).
- 컴포넌트 안에서 컴포넌트를 선언하지 않는다(린트).

## 4. TypeScript

- `any` 금지(린트). 모르는 값은 `unknown`으로 받고 좁혀서 쓴다.
- **외부에서 들어온 값(API 응답, localStorage, URL)은 신뢰하지 않는다.** 타입 단언(`as`) 대신 검사 함수로 확인 후 사용 (예: `isStoredBackground(value): value is StoredBackground`).
- `!`(non-null 단언)은 피하고 명시적으로 검사.
- 고정된 선택지는 유니온 + `as const` 배열 (`const CONTINENTS = ['Asia', …] as const`). `enum`은 쓰지 않는다.
- `type`을 기본으로 사용(`interface`는 확장이 필요할 때만).
- 타입만 가져올 때는 `import type`(린트).
- `noUncheckedIndexedAccess` 켜짐: `arr[i]`는 `T | undefined`라서 범위 밖 접근을 타입이 잡아준다.

## 5. 스타일 (Tailwind v4)

- **명세 값은 `src/index.css`의 `@theme` 토큰으로만.** `p-[120px]`, `text-[#18a0fb]`, `aspect-[360/227]` 같은 임의 값 금지 — `scripts/check-arbitrary-values.sh`가 린트·커밋·종료 전 훅에서 막는다. 새 값이 필요하면 토큰을 먼저 추가하고 출처(명세/Zeplin)를 주석으로.
  - 허용: Tailwind 기본 유틸(`rounded-full`, `line-clamp-6`, `object-cover`, `sr-only` 등)과 토큰 유틸(`aspect-card-image`, `backdrop-blur-input`, `text-card-body`).
  - 허용: 실행 중에 계산되는 값(슬라이더 핸들 위치 %)은 `style` 속성으로. 계산식에 쓰는 상수(범위 1000~2000 등)는 코드 상수로 한 곳에.
- 클래스 순서는 Prettier 플러그인이 정렬 — 손으로 맞추지 않는다.
- 조건부 클래스는 템플릿 문자열 + 삼항으로 충분하면 라이브러리(clsx 등)를 넣지 않는다.
- 상태 스타일은 가능한 한 속성 선택자로: `aria-invalid:border-invalid`, `aria-checked:bg-ink`. 상태와 접근성 속성이 하나로 묶여 어긋나지 않는다.
- 반응형은 후속 작업. 지금은 데스크톱(1680px) 기준으로 만들되, 폭을 고정값 대신 `max-w-*` + 그리드로 잡아 나중에 브레이크포인트만 추가하면 되게 한다.

## 6. 접근성 (평가 항목)

- 시맨틱 태그 우선: `main`, `section`(+`aria-labelledby`), `h1`→`h2` 순서, `button`/`a` 구분(이동은 `a`, 동작은 `button`).
- 모든 기능은 키보드로 가능해야 한다. 포커스가 보이게(`focus-visible:` 링), 포커스를 숨기지 않는다.
- 이미지 `alt`: 정보가 있으면 내용 설명, 장식이면 `alt=""`.
- 폼: `label` 연결, 오류는 `aria-invalid` + `aria-describedby` + 메시지 `role="alert"`.
- 동적으로 바뀌는 결과(필터 개수, 폼 결과)는 `aria-live="polite"`로 알린다.
- 색만으로 상태를 전달하지 않는다(오류는 색 + 문구).
- 애니메이션은 `motion-safe:`로 감싸 `prefers-reduced-motion`을 존중.

## 7. 보안

- **비밀 값은 브라우저 번들에 넣지 않는다.** Unsplash 키는 서버리스 함수(`api/`)에서만 `process.env.UNSPLASH_ACCESS_KEY`로 읽는다. `VITE_` 접두 환경 변수에는 공개돼도 되는 값만.
- `.env*`(`.env.example` 제외)와 `docs/ref/`는 커밋 금지 — 커밋 훅이 막는다.
- `dangerouslySetInnerHTML`, `eval`, `new Function`, `javascript:` URL 금지(린트).
- 배포 응답에는 보안 헤더(CSP 등, `vercel.json`)가 붙는다. 새 외부 출처(이미지·폰트·API)를 쓰면 CSP에도 추가해야 한다.
- 외부 링크는 `target="_blank"`일 때 `rel="noopener noreferrer"`(린트).
- 외부 데이터 검증: API 응답·localStorage 값은 형태를 검사하고, 이미지 URL은 `https:` + 허용 호스트(`images.unsplash.com`, `picsum.photos`)인지 확인한 뒤에만 사용. 실패하면 버리고 대체 경로로.
- 서버리스 함수(`api/*.ts`): 표준 `Request`/`Response`로 작성(`export function GET(request: Request)`), Node에서 그대로 실행되므로 상대 import에 `.js` 확장자를 붙인다(`./_lib/x.js`). `_`로 시작하는 폴더는 함수로 배포되지 않으니 함수 전용 코드는 `api/_lib/`, 브라우저와 함께 쓰는 코드는 `shared/`(여기도 `.js` 확장자). 환경 변수 타입은 `api/_lib/env.d.ts`.
- 서버리스 함수: 허용된 메서드(GET)만, 키·내부 오류 메시지는 응답에 넣지 않는다. 클라이언트에는 필요한 필드만 골라서 반환.
- 사용자 입력(이메일)은 화면에 그대로 다시 그릴 때도 React 텍스트로만 렌더링(HTML로 삽입하지 않음).
- 의존성은 꼭 필요한 것만. 추가할 때 이유를 `docs/DECISIONS.md`에 남긴다.

## 8. 성능

- **측정 없이 최적화하지 않는다.** `useMemo`/`useCallback`/`memo`는 실제로 느린 계산이나 불필요한 리렌더를 확인했을 때만.
- 이미지:
  - 화면 아래쪽 이미지(장소 카드)는 `loading="lazy"` + `decoding="async"`, `width`/`height` 또는 `aspect-ratio`로 자리를 미리 잡아 레이아웃 밀림(CLS) 방지.
  - 배경 이미지는 화면 크기에 맞는 해상도만 요청(Unsplash `w`, `q`, `fm=webp` 파라미터).
  - 이미지는 WebP(`public/images/*.webp`). 새 이미지도 표시 크기의 2배 이하로 줄여 WebP로 넣는다.
- 폰트: `preconnect` + `display=swap`, 쓰는 굵기(400·700)만 요청.
- 슬라이더 드래그처럼 연속 이벤트는 상태 업데이트를 가볍게 유지(필터 계산은 수십 개 배열이라 그대로 충분 — 느려지면 그때 `useDeferredValue`).
- 외부 API 호출은 최소화: 배경 이미지는 첫 방문 1회만(R2).
- 🔶 제출 전 Lighthouse(성능·접근성·권장사항)로 점검하고 점수를 `docs/DECISIONS.md`에 기록.

## 9. 테스트

- 순수 함수(`lib/`)는 단위 테스트 필수: 정상·경계·오류 케이스를 표(`it.each`)로.
- 컴포넌트는 사용자 관점으로(Testing Library): 역할·이름으로 찾고(`getByRole('button', { name: … })`), 구현 세부(클래스명, state)를 검사하지 않는다.
- 무작위·시간·저장소는 주입하거나 모킹해서 결과가 매번 같게.
- 테스트 데이터의 이메일은 예약 도메인(`user@example.com`)만 쓴다. 커밋 훅의 개인정보 검사가 그 외 주소를 막는다. 예외는 명세에 적힌 예시 `email@domain.com` 하나(명세 재현 테스트용).
- 단위 테스트 환경: `src/`는 jsdom, `api/`는 Node (Vitest projects `web`/`api`).
- E2E(Playwright, `e2e/*.spec.ts`, `npm run test:e2e`)는 실제 브라우저가 필요한 흐름만: 새로고침 후 배경 유지(R2), 키보드로 필터 조작 등.
  - **API는 항상 가짜 응답**(`e2e/support/mockApi.ts`). Unsplash 한도를 쓰지 않고, 성공·실패·한도 초과를 매번 같게 재현.
    페이지를 열면 섹션 2가 항상 `/api/background`를 부르므로 **모든 spec은 `page.goto` 전에 `mockBackground(page)`** — 배경 이미지 요청(Picsum)은 로컬 파일, Google Fonts는 빈 CSS로 돌려 외부 네트워크를 타지 않는다.
  - E2E는 전용 포트(5199)에 매번 새 개발 서버를 띄운다(떠 있는 서버를 재사용하지 않음, 개발 서버를 켜 둔 채로도 실행 가능). 여러 작업 트리에서 동시에 돌릴 때만 `E2E_PORT=518x`로 포트를 나눈다.
  - **접근성**: 새 화면 상태(결과 없음, 폼 오류·성공 등)를 만들면 그 상태에서 `expectNoA11yViolations(page)`(`e2e/support/a11y.ts`, WCAG 2.1 AA)를 추가.
  - 알려진 예외는 링크 색 대비 하나(시안 색 유지 결정). 링크 색(#18a0fb)을 쓰는 LEARN MORE 요소(이동할 곳이 없어 `button`)에 `data-a11y-exception="link-contrast"`를 붙여 색 대비 검사에서만 제외. 다른 예외는 추가하지 않는다 — 결정이 바뀌면 속성을 지운다.

## 10. Git

- 브랜치: `main` + 기능 브랜치(`feature/slider-custom` 등).
- 커밋 메시지: `type: 한국어 요약`. type = `Init`(초기 설정, 지원자 결정) · `feat` · `fix` · `refactor` · `test` · `docs` · `chore` · `style` · `perf`. 본문은 "왜"를 적는다. commit-msg 훅(`scripts/check-commit-msg.sh`)이 형식을 검사.
- 커밋 하나 = 의미 있는 변경 하나. 검사가 모두 통과한 상태로만 커밋.
- 커밋·푸시는 지원자 확인 후(CLAUDE.md).
