import { describe, expect, it } from 'vitest'
import { INITIAL_ERAS, type Era } from './filterPlaces'
import {
  boundaryLimits,
  isBoundaryActive,
  moveBoundary,
  toBoundaries,
  toggleEra,
  valueToPercent,
} from './yearEras'

// 시안 상태: 첫 구간(1000~1300)만 선택
const DESIGN_ERAS: Era[] = INITIAL_ERAS.map((era) => ({ ...era, isSelected: era.id === 'era-1' }))

describe('valueToPercent', () => {
  it.each([
    [1000, 0],
    [1250, 25],
    [1500, 50],
    [2000, 100],
  ])('%i년 → %i%', (year, percent) => {
    expect(valueToPercent(year)).toBe(percent)
  })
})

describe('toBoundaries', () => {
  it('구간 3개를 핸들 값 4개로 바꾼다', () => {
    expect(toBoundaries(INITIAL_ERAS)).toEqual([1000, 1300, 1700, 2000])
  })
})

describe('boundaryLimits', () => {
  const boundaries = [1000, 1300, 1700, 2000]
  it.each([
    { index: 0, min: 1000, max: 1200 }, // 첫 핸들: 아래는 범위 끝, 위는 다음 핸들 - 100
    { index: 1, min: 1100, max: 1600 },
    { index: 2, min: 1400, max: 1900 },
    { index: 3, min: 1800, max: 2000 }, // 마지막 핸들: 위는 범위 끝
  ])('핸들 $index → $min~$max', ({ index, min, max }) => {
    expect(boundaryLimits(boundaries, index)).toEqual({ min, max })
  })
})

describe('moveBoundary', () => {
  it('가운데 핸들을 옮기면 양쪽 구간 경계가 함께 바뀐다', () => {
    expect(toBoundaries(moveBoundary(INITIAL_ERAS, 1, 1400))).toEqual([1000, 1400, 1700, 2000])
  })

  it.each([
    { name: '이웃 핸들 쪽으로 넘어가면 100년 앞에서 멈춘다', index: 1, year: 1900, moved: 1600 },
    { name: '반대쪽 이웃도 마찬가지', index: 2, year: 1000, moved: 1400 },
    { name: '첫 핸들은 1000 아래로 못 간다', index: 0, year: 900, moved: 1000 },
    { name: '마지막 핸들은 2000 위로 못 간다', index: 3, year: 2100, moved: 2000 },
  ])('$name', ({ index, year, moved }) => {
    expect(toBoundaries(moveBoundary(INITIAL_ERAS, index, year))[index]).toBe(moved)
  })

  it('선택 상태는 그대로 둔다', () => {
    const moved = moveBoundary(DESIGN_ERAS, 2, 1500)
    expect(moved.map((era) => era.isSelected)).toEqual([true, false, false])
  })
})

describe('toggleEra', () => {
  it('해당 구간의 선택만 뒤집는다', () => {
    expect(toggleEra(INITIAL_ERAS, 'era-2').map((era) => era.isSelected)).toEqual([
      true,
      false,
      true,
    ])
  })
})

describe('isBoundaryActive', () => {
  it.each([
    { index: 0, expected: true }, // 1000: 오른쪽 구간 선택
    { index: 1, expected: true }, // 1300: 왼쪽 구간 선택
    { index: 2, expected: false }, // 1700: 양쪽 모두 선택 안 됨
    { index: 3, expected: false }, // 2000
  ])('시안 상태에서 핸들 $index → $expected', ({ index, expected }) => {
    expect(isBoundaryActive(DESIGN_ERAS, index)).toBe(expected)
  })
})
