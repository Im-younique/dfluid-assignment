import type { Continent, Place } from '../data/places';

// 연도 슬라이더 범위(명세 1000~2000). 슬라이더·필터 초기값·테스트가 모두 이 값을 쓴다.
export const YEAR_MIN = 1000;
export const YEAR_MAX = 2000;

export type ContinentFilterValue = Continent | 'All';

export type PlaceFilter = {
  continent: ContinentFilterValue;
  from: number;
  to: number;
};

// 첫 화면·"필터 초기화" 값: 대륙 All + 연도 전체 → 카드가 모두 보인다(DECISIONS R4).
export const INITIAL_FILTER: PlaceFilter = { continent: 'All', from: YEAR_MIN, to: YEAR_MAX };

// 대륙이 맞고(All이면 통과) 연도가 from~to 안(양 끝 포함)인 장소만 남긴다.
export const filterPlaces = (places: readonly Place[], filter: PlaceFilter): Place[] =>
  places.filter(
    (place) =>
      (filter.continent === 'All' || place.continent === filter.continent) &&
      place.year >= filter.from &&
      place.year <= filter.to,
  );
