import { describe, expect, it } from 'vitest';
import { PLACES } from '../data/places';
import {
  describeResults,
  filterPlaces,
  INITIAL_FILTER,
  YEAR_MAX,
  YEAR_MIN,
  type PlaceFilter,
} from './filterPlaces';

const idsFor = (filter: PlaceFilter) => filterPlaces(PLACES, filter).map((place) => place.id);

describe('describeResults', () => {
  it('개수와 대륙·연도 조건을 함께 문장으로 만든다', () => {
    expect(describeResults(8, INITIAL_FILTER)).toBe(
      '8 places found in all continents, 1000 to 2000',
    );
    expect(describeResults(1, { continent: 'Oceania', from: 1900, to: 2000 })).toBe(
      '1 place found in Oceania, 1900 to 2000',
    );
  });
});

describe('filterPlaces', () => {
  it('초기값(All, 1000~2000)이면 모든 장소를 데이터 순서대로 돌려준다', () => {
    expect(idsFor(INITIAL_FILTER)).toEqual(PLACES.map((place) => place.id));
  });

  it('데이터 연도는 모두 슬라이더 범위 안에 있다', () => {
    for (const place of PLACES) {
      expect(place.year).toBeGreaterThanOrEqual(YEAR_MIN);
      expect(place.year).toBeLessThanOrEqual(YEAR_MAX);
    }
  });

  it.each([
    { continent: 'Asia', expected: ['taj-mahal', 'forbidden-city'] },
    {
      continent: 'Europe',
      expected: ['pisa', 'sagrada-familia', 'saint-basils-cathedral'],
    },
    { continent: 'America', expected: ['fallingwater', 'empire-state-building'] },
    { continent: 'Oceania', expected: ['sydney-opera-house'] },
  ] as const)('대륙 $continent만 남긴다', ({ continent, expected }) => {
    expect(idsFor({ ...INITIAL_FILTER, continent })).toEqual(expected);
  });

  it.each([
    {
      name: '양 끝 연도와 같으면 포함',
      from: 1930,
      to: 1935,
      expected: ['fallingwater', 'empire-state-building'],
    },
    { name: 'from = to = 장소 연도면 그 장소만', from: 1173, to: 1173, expected: ['pisa'] },
    { name: 'from이 1 크면 제외', from: 1174, to: 1405, expected: [] },
    { name: 'to가 1 작으면 제외', from: 1000, to: 1172, expected: [] },
    {
      name: '중간 범위',
      from: 1400,
      to: 1700,
      expected: ['saint-basils-cathedral', 'taj-mahal', 'forbidden-city'],
    },
  ])('연도 범위: $name ($from~$to)', ({ from, to, expected }) => {
    expect(idsFor({ continent: 'All', from, to })).toEqual(expected);
  });

  it.each([
    {
      name: '대륙과 연도를 함께 적용',
      filter: { continent: 'Europe', from: 1500, to: 2000 },
      expected: ['sagrada-familia', 'saint-basils-cathedral'],
    },
    {
      name: '대륙은 맞지만 연도가 벗어나면 결과 없음',
      filter: { continent: 'Oceania', from: 1000, to: 1958 },
      expected: [],
    },
  ] as const)('$name', ({ filter, expected }) => {
    expect(idsFor(filter)).toEqual(expected);
  });

  it('빈 목록이면 빈 배열을 돌려준다', () => {
    expect(filterPlaces([], INITIAL_FILTER)).toEqual([]);
  });
});
