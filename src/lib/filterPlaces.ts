import type { Continent, Place } from '../data/places'

// 연도 슬라이더 범위(명세 1000~2000). 슬라이더·필터 초기값·테스트가 모두 이 값을 쓴다.
export const YEAR_MIN = 1000
export const YEAR_MAX = 2000

export type ContinentFilterValue = Continent | 'All'

/**
 * 연도 구간(4핸들 실험): 핸들 4개가 연도를 구간 3개로 나누고, 구간마다 선택을 켜고 끈다.
 * 이웃 구간은 경계를 공유한다(앞 구간의 to = 뒤 구간의 from = 그 사이 핸들 값).
 */
export type Era = {
  id: string
  from: number
  to: number
  isSelected: boolean
}

export type PlaceFilter = {
  continent: ContinentFilterValue
  eras: Era[]
}

// 시안의 핸들 값 1000·1300·1700·2000 → 구간 3개. 처음엔 모두 선택해 카드가 모두 보인다(DECISIONS R4).
export const INITIAL_ERAS: Era[] = [
  { id: 'era-1', from: YEAR_MIN, to: 1300, isSelected: true },
  { id: 'era-2', from: 1300, to: 1700, isSelected: true },
  { id: 'era-3', from: 1700, to: YEAR_MAX, isSelected: true },
]

// 첫 화면·"필터 초기화" 값: 대륙 All + 구간 기본 경계·전부 선택.
export const INITIAL_FILTER: PlaceFilter = { continent: 'All', eras: INITIAL_ERAS }

// 선택된 구간 중 하나라도 연도를 포함하면(양 끝 포함) 통과.
const isInSelectedEra = (year: number, eras: readonly Era[]): boolean =>
  eras.some((era) => era.isSelected && year >= era.from && year <= era.to)

// 대륙이 맞고(All이면 통과) 연도가 선택된 구간 안인 장소만 남긴다.
export const filterPlaces = (places: readonly Place[], filter: PlaceFilter): Place[] =>
  places.filter(
    (place) =>
      (filter.continent === 'All' || place.continent === filter.continent) &&
      isInSelectedEra(place.year, filter.eras),
  )
