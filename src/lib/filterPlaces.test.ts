import { describe, expect, it } from 'vitest'
import { PLACES } from '../data/places'
import {
  filterPlaces,
  INITIAL_ERAS,
  INITIAL_FILTER,
  YEAR_MAX,
  YEAR_MIN,
  type Era,
  type PlaceFilter,
} from './filterPlaces'

const idsFor = (filter: PlaceFilter) => filterPlaces(PLACES, filter).map((place) => place.id)

// 구간을 직접 정한 필터(대륙 All). selected: 구간마다 선택 여부
const erasFilter = (boundaries: number[], selected: boolean[]): PlaceFilter => ({
  continent: 'All',
  eras: selected.map((isSelected, index): Era => ({
    id: `era-${index + 1}`,
    from: boundaries[index] ?? YEAR_MIN,
    to: boundaries[index + 1] ?? YEAR_MAX,
    isSelected,
  })),
})

describe('filterPlaces', () => {
  it('초기값(All, 구간 전부 선택)이면 모든 장소를 데이터 순서대로 돌려준다', () => {
    expect(idsFor(INITIAL_FILTER)).toEqual(PLACES.map((place) => place.id))
  })

  it('데이터 연도는 모두 슬라이더 범위 안에 있다', () => {
    for (const place of PLACES) {
      expect(place.year).toBeGreaterThanOrEqual(YEAR_MIN)
      expect(place.year).toBeLessThanOrEqual(YEAR_MAX)
    }
  })

  it.each([
    { continent: 'Asia', expected: ['taj-mahal', 'forbidden-city'] },
    {
      continent: 'Europe',
      expected: ['pisa', 'sagrada-familia', 'saint-basils-cathedral'],
    },
    { continent: 'America', expected: ['fallingwater', 'empire-state-building'] },
    { continent: 'Oceania', expected: ['sydney-opera-house'] },
  ] as const)('대륙 $continent만 남긴다', ({ continent, expected }) => {
    expect(idsFor({ ...INITIAL_FILTER, continent })).toEqual(expected)
  })

  // 장소 연도: 1173 pisa, 1406 forbidden-city, 1555 saint-basils, 1632 taj-mahal, 1882 sagrada, 1930·1935·1959
  it.each([
    {
      name: '시안 상태(첫 구간만)',
      boundaries: [1000, 1300, 1700, 2000],
      selected: [true, false, false],
      expected: ['pisa'],
    },
    {
      name: '떨어진 두 구간',
      boundaries: [1000, 1300, 1700, 2000],
      selected: [true, false, true],
      expected: [
        'pisa',
        'sagrada-familia',
        'fallingwater',
        'empire-state-building',
        'sydney-opera-house',
      ],
    },
    {
      name: '구간 양 끝 연도와 같으면 포함',
      boundaries: [1000, 1173, 1406, 2000],
      selected: [false, true, false],
      expected: ['pisa', 'forbidden-city'],
    },
    {
      name: '구간 밖(첫 핸들 앞)이면 제외',
      boundaries: [1174, 1300, 1700, 2000],
      selected: [true, false, false],
      expected: [],
    },
    {
      name: '선택된 구간이 없으면 결과 없음',
      boundaries: [1000, 1300, 1700, 2000],
      selected: [false, false, false],
      expected: [],
    },
  ])('연도 구간: $name', ({ boundaries, selected, expected }) => {
    expect(idsFor(erasFilter(boundaries, selected)).toSorted()).toEqual(expected.toSorted())
  })

  it.each([
    {
      name: '대륙과 연도를 함께 적용',
      filter: { ...erasFilter([1000, 1300, 1700, 2000], [true, true, false]), continent: 'Europe' },
      expected: ['pisa', 'saint-basils-cathedral'],
    },
    {
      name: '대륙은 맞지만 연도가 벗어나면 결과 없음',
      filter: { continent: 'Oceania', eras: INITIAL_ERAS.slice(0, 2) },
      expected: [],
    },
  ] satisfies { name: string; filter: PlaceFilter; expected: string[] }[])(
    '$name',
    ({ filter, expected }) => {
      expect(idsFor(filter).toSorted()).toEqual(expected.toSorted())
    },
  )

  it('빈 목록이면 빈 배열을 돌려준다', () => {
    expect(filterPlaces([], INITIAL_FILTER)).toEqual([])
  })
})
