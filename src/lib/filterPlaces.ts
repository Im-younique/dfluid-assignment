import type { Continent, Place } from '../data/places';

export const YEAR_MIN = 1000;
export const YEAR_MAX = 2000;

export type ContinentFilterValue = Continent | 'All';

export type PlaceFilter = {
  continent: ContinentFilterValue;
  from: number;
  to: number;
};

export const INITIAL_FILTER: PlaceFilter = { continent: 'All', from: YEAR_MIN, to: YEAR_MAX };

// 양 끝 포함 — 핸들을 어떤 장소의 연도에 정확히 맞추면 그 장소가 남아야 한다.
export const filterPlaces = (places: readonly Place[], filter: PlaceFilter): Place[] =>
  places.filter(
    (place) =>
      (filter.continent === 'All' || place.continent === filter.continent) &&
      place.year >= filter.from &&
      place.year <= filter.to,
  );
