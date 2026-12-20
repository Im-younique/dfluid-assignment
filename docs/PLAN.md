# 구현 계획

마감 2026-12-22(화) 00:17 KST. 요구사항·명세는 `docs/REQUIREMENTS.md`, 화면 문구는 `docs/CONTENT.md`, 결정과 이유는 `docs/DECISIONS.md`, 코드 규칙은 `docs/CONVENTIONS.md`.
이 문서는 **확정된 결정이 반영된 현재 계획**이다. 결정이 바뀌면 DECISIONS.md와 이 문서를 함께 고친다.

## 0. 현재 상태와 다음 할 일 (작업할 때마다 갱신)

- 브랜치: `main`. 슬라이더만 `feature/slider-custom` / `feature/slider-native`로 나눠 A/B 비교, 4핸들 실험은 `feature/slider-four`.
- 커밋 접두: 초기 설정은 `Init:`(완료), 기능 구현부터 `feat:`/`fix:`/`test:`/`docs:` 등 (CONVENTIONS 10번).

| 단계                           | 상태    | 비고                                                                                                                                                              |
| ------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 요구사항·명세·Zeplin 실측 정리 | ✅ 완료 | REQUIREMENTS.md, CONTENT.md                                                                                                                                       |
| 기술 선택·하네스·컨벤션        | ✅ 완료 | DECISIONS.md, CONVENTIONS.md                                                                                                                                      |
| 섹션 1 / R1 프로필 랜덤        | ✅ 완료 | 1680px에서 Zeplin 실측과 일치(열 493·간격 20·블록 352·섹션 끝 860), 단위 테스트·axe 통과                                                                          |
| 섹션 2 / R3 뉴스레터 폼        | ✅ 완료 | 성공 표시는 토스트(주소 확인 안내 포함). 라벨 줄간격 기본(높이 19). 1680px 실측 명세와 일치, 오류·성공 상태 axe 통과                                              |
| 섹션 2 / R2 배경 고정          | ✅ 구현 | 단위·E2E(가짜 응답) 통과. `vercel dev` 실제 호출 1회 확인(200, 필요한 필드만, webp 1920, 작가 링크 utm). 화면+CSP는 미리보기 배포에서                             |
| 섹션 3 / R4 데이터·대륙 필터   | ✅ 완료 | 8개 카드·네이티브 라디오 대륙 필터. 1680px 실측(59·67·카드 365×415·아래 80) 명세와 일치                                                                           |
| 섹션 3 / 연도 슬라이더 A/B     | ✅ 완료 | **B안(native) 선택**·main 병합. A안은 `feature/slider-custom`에 보관. Firefox·Safari 확인 완료                                                                    |
| 결과 없음 화면                 | ✅ 완료 | 슬라이더로 1000~1100 좁혀 E2E·axe, 초기화 후 카드 8개·핸들 복귀 확인                                                                                              |
| 연도 슬라이더 4핸들 실험       | ✅ 종료 | **채택 안 함**(지원자, 12/19). 브랜치 `feature/slider-four`에 보관, 이유는 DECISIONS "시도했다가 버린 것"                                                         |
| 마무리                         | 🔄 진행 | 대조 점검 완료(12/19). 섹션 2 풀블리드·라벨 줄간격·크레딧 11px·파비콘·설명 반영. 남은 것은 제출 체크리스트(4번)                                                   |
| 지원자 코드 리뷰               | ✅ 완료 | 12/19~20. 셔플 교환·`shared/`·토스트 Provider·aria-live 통일·개수 안내 debounce·고대비 대응·주석 정리 등 반영(DECISIONS)                                          |
| 독립 리뷰 2종                  | ✅ 완료 | 12/20 면접관 관점 "조건부 제출 가능" + 일반 코드 리뷰. 문서 최신화·재배포, 지적 반영(확대·CSP·안내 문구·토스트 포커스·오류 문구 대비·슬라이더 숫자 겹침·E2E 서버) |
| 최종 리뷰 2종                  | ✅ 완료 | 12/20 면접관 관점 "합격" + 독립 코드 리뷰. 이메일 길이 제한·토스트 넘침 수정, 배경 일시 장애 동작 명시, README 로컬 실행 안내                                     |

## 1. 폴더 구조

```
src/
  main.tsx, App.tsx
  index.css                 # Tailwind + @theme 디자인 토큰 (명세 값은 여기에만)
  test/setup.ts             # Vitest 설정 (jest-dom)
  sections/
    ProfileSection.tsx      # 섹션 1, R1
    NewsletterSection.tsx   # 섹션 2, R2 배경 + R3 폼
    PlacesSection.tsx       # 섹션 3, R4
  components/
    ProfileCard.tsx, PlaceCard.tsx
    ContinentFilter.tsx, YearRangeSlider.tsx, EmptyState.tsx
    NewsletterForm.tsx
    PhotoCredit.tsx
    Toast.tsx, ToastProvider.tsx # 알림 스택(앱 최상단에 하나)
  hooks/
    usePersistentBackground.ts   # R2
    useToast.ts, useToastQueue.ts, useDebouncedValue.ts
  lib/
    shuffle.ts, validateEmail.ts, filterPlaces.ts, yearRange.ts, toastQueue.ts
    backgroundStorage.ts, picsumBackground.ts   # R2 저장·대체 이미지
  data/
    profiles.ts, places.ts       # 문구는 docs/CONTENT.md
shared/                     # 서버·브라우저 공용 (배경 응답 형식·검사, 허용 호스트, Unsplash UTM)
api/
  background.ts             # R2 서버리스 함수 (Unsplash 호출, 키는 여기서만)
  _lib/                     # 함수 전용 코드·환경 변수 타입 (배포 안 됨)
e2e/
  *.spec.ts                 # Playwright
  support/                  # a11y.ts(axe), mockApi.ts(API 가짜 응답)
public/images/*.webp        # 제공 에셋(WebP 변환본)
scripts/                    # 훅·검사 스크립트
```

## 2. 기능별 설계 (확정)

### R1 프로필 카드 랜덤 배치

- `shuffle()`(Fisher–Yates, 원본 불변, 난수 함수 주입 가능) → `useState(() => shuffle(profiles))`로 마운트 시 1회만 섞는다.
- 테스트: 같은 원소 집합, 원본 불변, 주입한 난수로 결과 고정.
- 프로필 3개의 이름·본문은 `docs/CONTENT.md`. 사진은 `profile-1~3.webp`를 시안 왼쪽부터 순서대로 매칭(어차피 무작위 배치라 순서는 의미 없음).
- LEARN MORE: 이동할 곳이 없어 `button`으로 만든다(DECISIONS "LEARN MORE"). 대문자는 CSS. 링크 색 대비 예외 속성 `data-a11y-exception="link-contrast"`를 붙인다.
- 구현 세부 (기본값 — 근거: 명세 → Zeplin → 컨벤션 순. 바꾸려면 지원자 확인 후 DECISIONS에 기록):
  - 제목 줄바꿈: Zeplin 원문에 "like" 뒤 강제 줄바꿈이 있어 `<br />`로 재현(폭 750에서 자연 줄바꿈은 "never" 뒤라 다름).
  - 정렬: 카드 안 사진·이름·본문·링크 모두 왼쪽 정렬(Zeplin 텍스트 레이어 `align left`).
  - 제목 단계: 섹션 1 제목 `h1`, 프로필 이름 `h2` / 섹션 2·3 제목 `h2`, 장소 카드 이름 `h3`.
  - 프로필 사진 `alt=""`: 바로 옆 이름(h2)이 같은 정보를 주므로 장식 이미지로 처리해 스크린리더 중복 낭독 방지.
  - 사진 크기: `size-profile-image` 클래스로 자리를 고정(숫자 `width`/`height` 속성을 따로 쓰지 않음 — 토큰 한 곳 원칙).
  - LEARN MORE 3개 구분: 같은 이름 버튼이 3개라 `aria-describedby`로 각 카드 이름을 연결("Learn more, Sed ut perspiciatis"로 읽힘).
  - 포커스 표시: `focus-visible:outline-2 outline-offset-2 outline-ink` (기본 유틸 + 기존 토큰).

### R2 배경 이미지 고정

- 흐름: 첫 방문 → `GET /api/background`(서버리스) → Unsplash `/photos/random?query=nature&orientation=landscape&content_filter=high` → 필요한 필드만 반환 → localStorage(`dfluid:newsletter-bg:v1`)에 저장. 재방문은 저장값만 사용(호출 없음).
- 반환·저장 필드: 이미지 URL(화면 폭에 맞춘 `w`·`q`·`fm=webp`), `alt`(alt_description), 작가 이름·프로필 링크, 출처(`unsplash` | `picsum`).
- `download_location` 호출(Unsplash 가이드라인)은 **서버리스 함수 안에서** 한다 — 클라이언트에서 부르면 CSP `connect-src 'self'`에 막히고 키도 필요.
- 예외 처리:
  - API 실패·키 없음·한도 초과(403/429) → Picsum `https://picsum.photos/seed/{seed}/1920/1080`, seed를 랜덤 생성해 저장 → 같은 브라우저에서 대체 이미지도 고정. **한 번 저장되면 출처와 상관없이 재시도하지 않는다**(재시도하면 이미지가 바뀌어 R2 위반).
  - 저장값 파싱 실패·형식 불일치·허용 호스트 아님 → 버리고 다시 받기.
  - localStorage 접근 불가 → 메모리에서만 유지(새로고침 시 바뀜).
  - 로딩 중·이미지 로드 실패 → 어두운 바탕(#333) + 오버레이, 섹션 최소 높이 740. 저장된 이미지가 깨지면 이번 방문은 바탕만, 저장값을 지워 다음 방문에 새로 받음.
- 사진 작가 크레딧: 섹션 2 오른쪽 아래 작은 캡션 "Photo by 이름 on Unsplash"(링크, 흐린 흰색, 보조 문구보다 작게). Picsum이면 Picsum 작가. 디자인을 해치지 않는 선에서 — 크기·위치는 화면 보고 조정.
- 같은 요청은 모듈에 진행 중 Promise를 보관해 재사용(StrictMode 이중 실행 대응, CONVENTIONS 3번).
- 테스트: 저장값 있으면 호출 안 함 / 없으면 1회 호출 후 저장 / 실패 시 Picsum / 잘못된 저장값 폐기 / 저장소 불가. E2E는 `mockApi`로 성공·실패 재현 + 새로고침 후 같은 이미지.

### R3 뉴스레터 폼 검증

- React Hook Form 기본 타이밍: `mode: 'onSubmit'`, `reValidateMode: 'onChange'` — 제출 시 첫 판정, 이후 입력마다 재판정.
- 검증: `validateEmail`(실용 정규식, 단위 테스트) + `type="email"`, 브라우저 기본 툴팁은 `noValidate`로 끔.
- 스타일: valid → 테두리 #00C300 / invalid → 테두리·문구 #FF6633, 전송 아이콘 회색 + `aria-disabled`. 상태는 `aria-invalid` 속성 선택자로.
- 접근성: `label` 연결, `aria-invalid`, `aria-describedby`, 오류 문구 `role="alert"`, 전송 버튼 `aria-label="Subscribe"`, Enter 제출.
- 길이: 254자 초과는 별도 문구 `Email is too long.`(RHF `maxLength` 규칙, 입력창 속성은 쓰지 않음).
- 제출 성공: 실제 발송 없음. `[Demo]` 접두 + 토스트(오른쪽 아래, 쌓임, 6초). 입력 초기화.

### R4 카드 데이터 + 필터

- 데이터 `places.ts`: `{ id, name, country, continent, year, description, image, imageAlt }`, `continent`는 `'Asia' | 'Europe' | 'America' | 'Oceania'`.
  - 8개: 시안 4개 + 추가 4개(타지마할·자금성 Asia, 시드니 오페라하우스 Oceania, 엠파이어 스테이트 빌딩 America). 문구·연도·대륙은 `docs/CONTENT.md`, 이미지는 `public/images/card-*.webp`. 연도는 착공(시작) 연도. 성 바실리 대성당은 1555·Europe.
- 필터 초기값: 연도 1000~2000 전체(양 끝 포함), 대륙 All. "필터 초기화"도 이 값으로.
- 대륙 필터: All + 4개, 표기 "All / Asia / Europe / America / Oceania". `fieldset` + 숨긴 네이티브 라디오(방향키 이동은 브라우저), 활성 탭 검정 배경·흰 글자.
- 연도 범위 슬라이더: 핸들 2개(시작·끝), 범위 1000~2000, 핸들 안에 연도 숫자. 구현 방식은 A/B 비교 후 **B(native) 선택**:
  - `feature/slider-custom`: 직접 만든 `role="slider"` 2개 + `aria-valuemin/max/now/valuetext` + Pointer Events + 방향키·PageUp/Down·Home/End
  - `feature/slider-native`: `input[type=range]` 2개 겹치기
  - 공통 규칙: 두 핸들 교차 금지, step 1, 드래그 중 즉시 필터. 트랙은 핸들 중심 사이(Zeplin).
- 필터 로직 `filterPlaces(places, { continent, from, to })` 순수 함수 + 단위 테스트.
- 결과 없음: 안내 문구 + `Reset filters` 버튼(누르면 섹션 제목으로 포커스) + 결과 안내 `aria-live`(조건 포함, 500ms debounce).
- 카드: 본문 `line-clamp-6`, 이미지 `aspect-card-image` + `object-cover` + `loading="lazy"`, 최소 높이 415.

### 공통

- 레이아웃 값은 REQUIREMENTS "Zeplin 레이어 실측" 표의 **적용** 열(명세 우선, 없으면 Zeplin) → 모두 `src/index.css` 토큰.
- 데스크톱(1680px) 기준. 고정 폭 대신 `max-w-*` + 그리드로 만든다.
- 접근성: landmark, 이미지 alt, 포커스 링, `prefers-reduced-motion`. 화면 상태마다 axe E2E.

## 3. 일정 (남은 기간)

| 날짜       | 작업                                                                               |
| ---------- | ---------------------------------------------------------------------------------- |
| 12/19 (토) | 섹션 1(R1), 섹션 2(R3 → R2)                                                        |
| 12/20 (일) | 섹션 3(R4 데이터·대륙 필터·결과 없음), 슬라이더 A/B 두 브랜치                      |
| 12/21 (월) | 슬라이더 선택·병합, 재검토 항목, `check:all`, 배포, 시안 대조, 메모 작성, **제출** |

## 4. 제출 체크리스트

- [x] 저장소 공개(또는 권한 부여) 확인, README에 실행 방법·결정 요약
- [x] `npm run check:all` 통과 (E2E·접근성·의존성 취약점, 12/20)
- [x] 배포 URL 동작 확인(시크릿 창에서 R2 고정 동작, Vercel 환경 변수 `UNSPLASH_ACCESS_KEY` 설정)
- [x] 배포 응답의 보안 헤더 확인(개발자 도구 Network → 응답 헤더에 CSP 등) + 콘솔에 CSP 위반 없음
- [x] Lighthouse 점검 후 점수를 DECISIONS.md에 기록(12/20 재측정 89·96·100·100)
- [x] 필수 4가지 동작 확인 + 결과 없음 화면 — 제출 직전 배포본에서 한 번 더(12/20, 새 브라우저 상태)
- [x] Firefox 화면 확인(Chromium과 같음) / [x] Safari 지원자 직접 확인(12/20)
- [x] 마무리: R3 라벨 줄간격 "기본"(`leading-natural`) — 라벨 높이 24 → 19
- [x] 배포(Production) 동작·보안 헤더·CSP 위반 없음 확인(12/19, `dfluid-assignment-ochre.vercel.app`) — 마무리 커밋 `ac43b0c` 재배포 완료
- [x] GitHub 저장소: **제출 직전에 공개**(지원자 결정, 12/20). 공개 전 모든 브랜치 기록의 개인정보·키 검사
- [x] 출처 최종 확인(`docs/CREDITS.md` — 추가 카드 이미지·위키백과 문구는 기록 완료, README에서 링크)
- [x] `docs/AI_LOG.md` → 제출 양식 "AI 사용 기록"(3000자 이내) — 초안 작성(로컬 `docs/ref/`), 지원자 최종 확인
- [x] `docs/DECISIONS.md` → 제출 양식 "내가 한 선택과 시도"(5000자 이내) — 같음
- [ ] 제출 폼: 코드 주소(500자), 배포 주소(300자), 두 메모, 공개 확인 체크 → 제출 (지원자가 직접, 기한 내 재제출 가능)

## 5. 열린 결정 (지원자 확인 필요)

1. ~~성공 표시~~ → 토스트 + 주소 확인 안내 확정. ~~카드 그리드/가로 스크롤~~ → 그리드. ~~링크 색~~ → 시안 색 유지. ~~반응형~~ → 데스크톱 기준. ~~크레딧~~ → 오른쪽 아래·11px. ~~utm_source~~ → `Dfluid` (모두 12/19, DECISIONS)
2. ~~슬라이더 4핸들 채택~~ → 안 함. ~~크레딧 대비~~ → 이번 단계에서 손대지 않음 (12/19)
3. ~~재검토: 대륙 필터, 결과 없음 화면, LEARN MORE~~ → 현 방식 유지 (12/20)
