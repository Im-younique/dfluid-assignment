# 구현 계획

마감 2026-12-22(화) 00:17 KST. 요구사항 상세는 `docs/REQUIREMENTS.md`.
평가 포인트: 요구사항 충족 · 시안 재현도 · 코드 구조/가독성 · 예외 처리 · 접근성 · 선택의 이유. 면접에서 코드를 함께 보고 즉석 수정을 요청할 수 있으므로 **지원자가 전부 설명할 수 있는 단순한 구조**를 우선한다.

## 0. 기술 선택 (제안 — 시작 전에 지원자와 확정)

| 항목   | 제안                                                                        | 이유 / 대안                                                                                                                                                                                    |
| ------ | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 빌드   | **Vite + React + TypeScript**                                               | 정적 한 장짜리 페이지라 SSR 이점이 없고, 랜덤 정렬·localStorage가 SSR 하이드레이션 불일치를 만들지 않음. 대안: Next.js(지원자 주력) — 쓸 경우 랜덤·저장 로직을 클라이언트 전용으로 분리해야 함 |
| 스타일 | **Tailwind CSS v4** (`@theme`에 명세 토큰 정의) 또는 CSS Modules + CSS 변수 | 명세 값이 많아 토큰을 한 곳에 두는 게 핵심. 지원자 실무 스택은 Tailwind                                                                                                                        |
| 상태   | React state + 커스텀 훅                                                     | 전역 상태 라이브러리 불필요                                                                                                                                                                    |
| 테스트 | Vitest (+ Testing Library), 필요 시 Playwright 1~2개                        | 지원자가 실무에서 Vitest·Playwright 사용                                                                                                                                                       |
| 배포   | Vercel                                                                      | 지원자 경험 있음. 환경 변수로 API 키 관리                                                                                                                                                      |
| 저장소 | GitHub 공개 저장소 (계정 Im-younique)                                       | 생성·공개는 지원자 확인 후                                                                                                                                                                     |

## 1. 폴더 구조 (안)

```
src/
  main.tsx, App.tsx
  styles/ (tokens, globals)
  sections/
    ProfileSection.tsx      # R1
    NewsletterSection.tsx   # R2 배경 + R3 폼
    PlacesSection.tsx       # R4
  components/
    ProfileCard.tsx, PlaceCard.tsx
    ContinentFilter.tsx, YearRangeSlider.tsx, EmptyState.tsx
    NewsletterForm.tsx
  hooks/
    usePersistentBackground.ts   # R2
  lib/
    shuffle.ts          # Fisher–Yates
    validateEmail.ts
    filterPlaces.ts
  data/
    profiles.ts, places.ts
public/images/ (에셋 복사)
```

## 2. 기능별 설계

### R1 프로필 카드 랜덤 배치

- `shuffle()`(Fisher–Yates, 원본 불변)으로 `useState(() => shuffle(profiles))` — 마운트 시 1회만 섞어 리렌더마다 바뀌지 않게.
- 테스트: 결과가 같은 원소 집합인지, 원본 배열 불변인지. (무작위성은 Math.random 주입/모킹)

### R2 배경 이미지 고정

- 첫 방문: Unsplash `GET /photos/random?query=nature&orientation=landscape` (Authorization: Client-ID) → `{ url(urls.regular 또는 raw+w/q 파라미터), alt_description, 작가 이름/링크, download_location }`를 localStorage(`dfluid:newsletter-bg:v1`)에 저장.
- 재방문/새로고침: 저장값 사용, API 호출 없음 → 시간당 50회 제한에도 안전.
- 예외 처리:
  - 저장값 파싱 실패/스키마 불일치 → 삭제 후 재요청
  - API 실패·키 없음·rate limit(403) → 폴백. 후보: Picsum `https://picsum.photos/seed/{seed}/1920/1080` (seed를 랜덤 생성해 저장 → 동일 브라우저 고정 유지) 또는 단색/그라데이션
  - 로딩 중에는 오버레이 색 배경으로 레이아웃 고정(섹션 높이 740px)
  - localStorage 접근 불가(사파리 프라이빗 등) → 메모리에서만 유지
- Unsplash 가이드라인: 사진 작가 크레딧 표기(작은 캡션), 사용 시 `download_location` 호출 권장, 이미지 URL 핫링크 사용.
- API 키 노출 선택지: (a) `VITE_` 클라이언트 키 — 간단, Unsplash Access Key는 공개용 Client-ID이지만 남용 위험 → 메모에 언급 / (b) Vercel 서버리스 함수로 프록시해 키 숨김 — 시도해볼 가치. **결정 후 DECISIONS.md에 기록**.
- 테스트: 저장값 있으면 fetch 안 함, 없으면 1회 호출 후 저장, 실패 시 폴백.

### R3 뉴스레터 폼 검증

- 상태: `idle`(입력 전) / `valid` / `invalid`. 표시 타이밍 제안: 입력 중에는 판정 보류 → blur 또는 제출 시 첫 판정, 이후엔 입력마다 재판정 (타이핑 중 바로 빨갛게 되는 것 방지). 시안 해석이므로 메모에 이유 기록.
- 검증: 실용적인 정규식(`local@domain.tld`) + `type="email"`이지만 브라우저 기본 툴팁은 `noValidate`로 끄고 커스텀 메시지 사용.
- 스타일: valid → 테두리 #00C300 / invalid → 테두리·문구 #FF6633, 전송 아이콘 회색 + 버튼 `aria-disabled`.
- 접근성: `<label for>`, `aria-invalid`, `aria-describedby`로 오류 문구 연결, 오류 문구 `role="alert"`/`aria-live="polite"`, 전송 버튼 `aria-label="Subscribe"`.
- 제출: 실제 백엔드 없음 → 성공 상태(예: "Thanks for subscribing!") 표시 후 입력 초기화. 시안에 없는 상태이므로 메모에 기록. Enter 키 제출 지원.
- 테스트: validateEmail 단위 테스트(정상/오류 케이스 표), 폼 상호작용(Testing Library).

### R4 카드 데이터 + 필터

- 데이터 `places.ts`: `{ id, title, country, continent: 'Asia'|'Europe'|'America'|'Oceania', year, description, image, imageAlt }`. 시안 4개(피사 1173, 사그라다 파밀리아 1882, 낙수장 1935, 성 바실리 대성당 1561) + 아시아·오세아니아 포함 8~12개 추가.
  - 추가 카드 이미지: 라이선스가 명확한 출처(Unsplash/Wikimedia Commons)에서 받아 `public/images`에 넣고 출처를 `docs/CREDITS.md`에 기록. 또는 범위를 줄여 텍스트·이미지 확보가 쉬운 것만.
  - 연도 분포가 1000~2000 전체에 퍼지도록 (예: 앙코르와트 ~1150, 자금성 1420, 타지마할 1653, 시드니 오페라하우스 1973 등). 1000 이전/2000 이후 데이터 처리 규칙도 정할 것.
  - 시안 오타 "Pica/Ameria": 바로잡을지 결정(제안: Pisa/America로 수정하고 메모에 기록).
- 대륙 필터: All + 4개. 시맨틱은 `role="radiogroup"`(+ 방향키 이동) 또는 버튼 그룹 `aria-pressed`. 활성 탭 검정 배경·흰 글자.
- 연도 범위 슬라이더(가장 큰 작업):
  - 시안 핸들 4개 표시(1000·1300·1700·2000)는 "선택 구간(검정) / 나머지(회색)"를 보여주는 그림으로 해석 → **핸들 2개(시작·끝) 범위 슬라이더**로 구현, 핸들 안에 연도 숫자 표시. 해석 내용을 메모에 기록.
  - 구현 방식 후보: (a) `input[type=range]` 2개 겹치기 — 키보드/스크린리더 기본 지원, 핸들 커스터마이즈가 까다로움 / (b) 커스텀 div + `role="slider"` + `aria-valuemin/max/now/valuetext` + Pointer Events + 방향키·PageUp/Down·Home/End. 제안: (b)로 시안 재현도 확보하되 접근성 속성 꼼꼼히, 또는 시간 부족 시 (a).
  - 규칙: 두 핸들 교차 금지(최소 간격 0 또는 1년), step 1(키보드 Shift로 10 단위 등), 드래그 중 즉시 필터.
- 필터 로직 `filterPlaces(places, { continent, from, to })` 순수 함수 → 단위 테스트.
- 결과 없음 화면: 안내 문구 + "필터 초기화" 버튼(포커스 이동 고려), `aria-live`로 결과 개수 안내("4 places").
- 카드: 본문 6줄 `line-clamp`, 이미지 `aspect-ratio: 360/227` + `object-fit: cover` + `loading="lazy"`, 최소 높이 415px.

### 공통: 레이아웃·폰트·반응형·접근성

- Google Fonts: Exo 2(400,700), Montserrat(400,700) — `preconnect` + `display=swap`.
- 1680px 기준 `max-width: 1680px; padding-inline: 80px`. 반응형 제안: 카드 4열 → 1200px 이하 2열 → 640px 이하 1열, 프로필 3열 → 1열, 필터 줄바꿈, 섹션 2 높이 min-height로 전환. (시안에 없으므로 자유 — 메모 기록)
- 접근성: landmark(`main`, `section` + `aria-labelledby`), 이미지 alt, 포커스 링, 색 대비(링크 #18a0fb on white는 대비 낮음 → 확인 후 판단), `prefers-reduced-motion`.
- LEARN MORE: 대상이 없으므로 `href="#"` 대신 버튼/비활성 링크 처리 고민 → 메모.

## 3. 일정 (수락 12/17 00:17 → 마감 12/22 00:17)

| 날짜                 | 작업                                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| 12/17~18 (평일 짧게) | 기술 확정, 스캐폴딩, 토큰·폰트, Vercel·GitHub 연결(빈 페이지 먼저 배포)                                    |
| 12/19 (토)           | 섹션 1(R1), 섹션 2(R2·R3)                                                                                  |
| 12/20 (일)           | 섹션 3(R4: 데이터·필터·슬라이더·빈 상태), 반응형                                                           |
| 12/21 (월)           | 테스트, 접근성 점검(키보드·스크린리더·Lighthouse), 시안 대조, 메모 작성, **제출**(마감 전날 밤, 여유 있게) |

## 4. 제출 체크리스트

- [ ] 저장소 공개(또는 권한 부여) 확인, README에 실행 방법·결정 요약
- [ ] `npm run check:all` 통과 (E2E·접근성·의존성 취약점)
- [ ] 배포 URL 동작 확인(시크릿 창에서 R2 고정 동작, API 키 환경 변수 설정)
- [ ] 배포 응답의 보안 헤더 확인(개발자 도구 Network → 응답 헤더에 CSP 등) + 콘솔에 CSP 위반 없음
- [ ] Lighthouse 점검 후 점수를 DECISIONS.md에 기록
- [ ] 필수 4가지 동작 확인 + 결과 없음 화면
- [ ] `docs/AI_LOG.md` → 제출 양식 "AI 사용 기록"(3000자 이내)
- [ ] `docs/DECISIONS.md` → 제출 양식 "내가 한 선택과 시도"(5000자 이내)
- [ ] 제출 폼: 코드 주소(500자), 배포 주소(300자), 두 메모, 공개 확인 체크 → 제출 (기한 내 재제출 가능)
- [ ] 제출 후 JobTracker·노션 디플루이드 항목 갱신

## 5. 열린 결정 (지원자 확인 필요)

12/19 확정분은 `docs/DECISIONS.md`. 남은 것:

1. 뉴스레터 성공 표시 방식(토스트/인라인)과 문구(`[Demo]` 접두는 확정)
2. 슬라이더 A/B 결과 비교 후 최종 선택, 핸들 4개 실험 여부
3. 재검토: 대륙 필터 radiogroup, 결과 없음 화면 / 링크 색 대비 / 반응형 / LEARN MORE 연결 대상
