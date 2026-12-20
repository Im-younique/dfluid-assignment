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

// 조건까지 문구에 넣는다 — 개수만 읽으면 대륙을 바꿔도 개수가 같을 때 문구가 그대로라 스크린리더가 아무것도 읽지 않는다.
export const describeResults = (count: number, filter: PlaceFilter): string => {
  const places = count === 1 ? '1 place' : `${count} places`;
  const continent = filter.continent === 'All' ? 'all continents' : filter.continent;
  return `${places} found in ${continent}, ${filter.from} to ${filter.to}`;
};

// 양 끝 포함 — 핸들을 어떤 장소의 연도에 정확히 맞추면 그 장소가 남아야 한다.
export const filterPlaces = (places: readonly Place[], filter: PlaceFilter): Place[] =>
  places.filter(
    (place) =>
      (filter.continent === 'All' || place.continent === filter.continent) &&
      place.year >= filter.from &&
      place.year <= filter.to,
  );
