# 화면 문구 (원문)

> 출처: Zeplin 화면 텍스트 레이어 원문 (2026-12-19 추출). `src/data/*.ts`와 섹션 컴포넌트는 이 문구를 그대로 쓴다.
> 수정 규칙: 시안 오타 "Pica"→"Pisa", "Ameria"→"America", 대륙 탭 대소문자 통일 (DECISIONS "시안 오타 수정"). 그 외 문구는 바꾸지 않는다.
> 장소 카드 본문은 위키백과 영문 소개문(CC BY-SA 4.0) — 제출 전 `docs/CREDITS.md`에 출처 표기.

## 섹션 1

- 제목: `Snap photos and share like never before` (시안은 "like" 뒤 줄바꿈 — 제목 폭 750px에서는 자연 줄바꿈이 "never" 뒤라 `<br />`로 재현 — PLAN R1 구현 세부)
- 프로필 카드 (사진 `profile-1~3.webp`를 시안 왼쪽부터 순서대로 매칭)

| #   | 이름                | 본문                                                                                                                                        |
| --- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Sed ut perspiciatis | Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem. |
| 2   | Lorem ipsum dolor   | Amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis.        |
| 3   | Nemo enim ipsam     | Consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor.               |

- LEARN MORE: 문구 `Learn more` (화면에서는 CSS로 대문자). 이동할 곳이 없어 `button`(DECISIONS "LEARN MORE").

## 섹션 2

- 제목: `Sed ut perspiciatis unde omnis`
- 본문: `There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form, by injected humour, or randomised words which don't look even slightly believable. If you are going to use a passage of Lorem Ipsum, you need to be sure there isn't anything embarrassing hidden in the middle of text. All the Lorem Ipsum generators on the Internet tend to repeat predefined chunks as necessary.`
- 보조 문구: `Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore.`
- 폼 라벨: `Subscribe to our newsletter`
- 입력 placeholder: `Enter your email`
- 오류 문구(명세 @input validation): `Please enter a valid email!`

## 섹션 3

- 제목: `Duis tincidunt ut ligula vitae mollis.`
- 대륙 탭: `All` / `Asia` / `Europe` / `America` / `Oceania` (시안: All, Asia, europe, ameria, oceania)
- 슬라이더 핸들 예시: 1000, 1300, 1700, 2000 (시안 그림)

### 장소 카드 (시안 4개)

| 제목 행 (나라, 이름)            | 연도                                                | 대륙(분류)                                    |
| ------------------------------- | --------------------------------------------------- | --------------------------------------------- |
| Italy, Pisa (시안 "Pica")       | 1173                                                | Europe                                        |
| Spain, Sagrada Família          | 1882                                                | Europe                                        |
| US, Fallingwater                | 1935                                                | America                                       |
| Russia, Saint Basil's Cathedral | 1555 (시안에서 잘려 안 보임 — 착공 연도, 아래 규칙) | Europe (모스크바는 우랄산맥 서쪽 유럽 러시아) |

**연도 규칙**: 시안 연도는 모두 **시작 연도**다 — 피사의 사탑 1173(착공), 사그라다 파밀리아 1882(착공), 낙수장 1935(설계, 착공은 1936). 그래서 잘린 성 바실리 대성당과 추가 카드도 착공 연도를 쓴다. 확인 출처는 각 건축물의 영문 위키백과.

본문:

- **Pisa**: The Leaning Tower of Pisa, or simply the Tower of Pisa (torre di Pisa), is the campanile, or freestanding bell tower, of Pisa Cathedral. It is known for its nearly four-degree lean, the result of an unstable foundation. The tower is one of three structures in the Pisa's Cathedral Square (Piazza del Duomo), which includes the cathedral and Pisa Baptistry.
- **Sagrada Família**: The Basílica i Temple Expiatori de la Sagrada Família, otherwise known as Sagrada Família, is a church under construction in the Eixample district of Barcelona, Catalonia, Spain. It is the largest unfinished Catholic church in the world. Designed by Catalan architect Antoni Gaudí (1852–1926), in 2005 his work on Sagrada Família was added to an existing (1984) UNESCO World Heritage Site, "Works of Antoni Gaudí". On 7 November 2010, Pope Benedict XVI consecrated the church and proclaimed it a minor basilica.
- **Fallingwater**: Fallingwater is a house designed by the architect Frank Lloyd Wright in 1935. Situated in the Mill Run section of Stewart township, in the Laurel Highlands of southwest Pennsylvania, about 70 miles (110 km) southeast of Pittsburgh in the United States, it is built partly over a waterfall on the Bear Run river. The house was designed to serve as a weekend retreat for Liliane and Edgar J. Kaufmann, the owner of Pittsburgh's Kaufmann's Department Store.
- **Saint Basil's Cathedral**: The Cathedral of Vasily the Blessed (Russian: Собор Василия Блаженного, romanized: Sobor Vasiliya Blazhennogo), known in English as Saint Basil's Cathedral, is an Orthodox church in Red Square of Moscow, and is one of the most popular cultural symbols of Russia.

### 장소 카드 (추가 4개 — 시안에 없는 Asia·Oceania를 채우고 대륙별로 최소 1개)

문구는 영문 위키백과 요약(2026-12-19), 이미지는 Unsplash(`docs/CREDITS.md`). 제목 행 형식은 시안과 같은 "나라, 이름".

| 제목 행                       | 연도 (착공)                 | 대륙    | 이미지                            |
| ----------------------------- | --------------------------- | ------- | --------------------------------- |
| India, Taj Mahal              | 1632 (1631 지시, 1632 착공) | Asia    | `card-taj-mahal.webp`             |
| China, Forbidden City         | 1406 (1420 완공)            | Asia    | `card-forbidden-city.webp`        |
| Australia, Sydney Opera House | 1959 (1973 개관)            | Oceania | `card-sydney-opera-house.webp`    |
| US, Empire State Building     | 1930 (1931 완공)            | America | `card-empire-state-building.webp` |

본문:

- **Taj Mahal**: The Taj Mahal is an ivory-white marble mausoleum on the right bank of the river Yamuna in Agra, Uttar Pradesh, India. It was commissioned in 1631 by the fifth Mughal emperor, Shah Jahan, to house the tomb of his late wife, Mumtaz Mahal; it also houses the tomb of Shah Jahan himself. The tomb is the centrepiece of a 17-hectare (42-acre) complex, which includes a mosque and a guest house, and is set in formal gardens bounded on three sides by a crenellated wall.
- **Forbidden City**: The Forbidden City is the imperial palace complex in the center of the Imperial City in Beijing, China. It was the residence of twenty-four Ming and Qing dynasty Emperors and was the center of political power in China from 1420 to 1924. The palace is now administered by the Palace Museum and has been a UNESCO World Heritage Site since 1987. The Forbidden City is one of the most famous palaces in all of Chinese history and is the largest preserved royal palace complex still standing in the world.
- **Sydney Opera House**: The Sydney Opera House is a multi-venue performing arts centre in Sydney, New South Wales, Australia. Located on the foreshore of Sydney Harbour, it is widely regarded as one of the world's most famous and distinctive buildings, and a masterpiece of 20th-century architecture.
- **Empire State Building** (요약 앞 3문장): The Empire State Building is a 102-story, supertall skyscraper in the Midtown South neighborhood of Manhattan, New York City, United States. The building was designed in the Art Deco style by Shreve, Lamb & Harmon and constructed between 1930 and 1931. Its name is derived from "Empire State", the nickname of New York state.

## 시안에 없어 추가한 문구

시안에 없는 상태·안내라 직접 정했다(이유는 `docs/DECISIONS.md`).

- 이메일 길이 초과(254자 초과): `Email is too long.`
- 구독 성공 토스트: `[Demo] Thanks for subscribing!` / `Please check (입력한 주소) to confirm your subscription.`
- 토스트 닫기 버튼(스크린리더): `Dismiss notification`
- 결과 없음: `No places match your filters.` / 버튼 `Reset filters`
- 결과 안내(스크린리더): `N places found in (대륙 또는 all continents), (시작) to (끝)` — 1개면 `1 place`
- 장소 카드 연도 앞말(스크린리더): `Construction began in`
- 사진 작가 표기: `Photo by (작가) on Unsplash`(Picsum이면 Picsum), 새 탭 안내(스크린리더) `(opens in new tab)`
