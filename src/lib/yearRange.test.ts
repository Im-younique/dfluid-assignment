import { describe, expect, it } from 'vitest'
import { YEAR_MAX, YEAR_MIN } from './filterPlaces'
import {
  handleBounds,
  moveHandle,
  percentToValue,
  pickHandle,
  valueForKey,
  valueToPercent,
} from './yearRange'

describe('valueToPercent', () => {
  it.each([
    { value: YEAR_MIN, expected: 0 },
    { value: 1500, expected: 50 },
    { value: 1250, expected: 25 },
    { value: YEAR_MAX, expected: 100 },
  ])('$value → $expected%', ({ value, expected }) => {
    expect(valueToPercent(value)).toBe(expected)
  })
})

describe('percentToValue', () => {
  it.each([
    { percent: 0, expected: 1000 },
    { percent: 50, expected: 1500 },
    { percent: 12.34, expected: 1123 }, // 1123.4 → 반올림
    { percent: 12.36, expected: 1124 }, // 1123.6 → 반올림
    { percent: 100, expected: 2000 },
    { percent: -10, expected: 1000 }, // 트랙 왼쪽 밖 → 최솟값
    { percent: 130, expected: 2000 }, // 트랙 오른쪽 밖 → 최댓값
  ])('$percent% → $expected', ({ percent, expected }) => {
    expect(percentToValue(percent)).toBe(expected)
  })
})

describe('handleBounds', () => {
  it.each([
    { handle: 'from', expected: { min: 1000, max: 1700 } },
    { handle: 'to', expected: { min: 1300, max: 2000 } },
  ] as const)('$handle 핸들은 다른 핸들까지만 갈 수 있다', ({ handle, expected }) => {
    expect(handleBounds(handle, 1300, 1700)).toEqual(expected)
  })
})

describe('moveHandle', () => {
  it.each([
    { handle: 'from', value: 1200, expected: { from: 1200, to: 1700 } },
    { handle: 'from', value: 1800, expected: { from: 1700, to: 1700 } }, // 끝 핸들을 넘지 못함
    { handle: 'from', value: 900, expected: { from: 1000, to: 1700 } },
    { handle: 'to', value: 1900, expected: { from: 1300, to: 1900 } },
    { handle: 'to', value: 1200, expected: { from: 1300, to: 1300 } }, // 시작 핸들을 넘지 못함
    { handle: 'to', value: 2100, expected: { from: 1300, to: 2000 } },
  ] as const)('$handle → $value', ({ handle, value, expected }) => {
    expect(moveHandle(handle, value, 1300, 1700)).toEqual(expected)
  })
})

describe('pickHandle', () => {
  it.each([
    { value: 1100, from: 1300, to: 1700, expected: 'from' }, // 시작 핸들 왼쪽
    { value: 1400, from: 1300, to: 1700, expected: 'from' }, // 시작 핸들에 더 가까움
    { value: 1600, from: 1300, to: 1700, expected: 'to' },
    { value: 1500, from: 1300, to: 1700, expected: 'to' }, // 정확히 가운데 → 끝
    { value: 1900, from: 1300, to: 1700, expected: 'to' },
    { value: 1400, from: 1500, to: 1500, expected: 'from' }, // 겹친 핸들 왼쪽
    { value: 1600, from: 1500, to: 1500, expected: 'to' }, // 겹친 핸들 오른쪽
  ] as const)('$value (범위 $from~$to) → $expected', ({ value, from, to, expected }) => {
    expect(pickHandle(value, from, to)).toBe(expected)
  })
})

describe('valueForKey', () => {
  it.each([
    { key: 'ArrowRight', value: 1500, expected: 1501 },
    { key: 'ArrowUp', value: 1500, expected: 1501 },
    { key: 'ArrowLeft', value: 1500, expected: 1499 },
    { key: 'ArrowDown', value: 1500, expected: 1499 },
    { key: 'PageUp', value: 1500, expected: 1600 },
    { key: 'PageDown', value: 1500, expected: 1400 },
    { key: 'PageUp', value: 1750, expected: 1800 }, // 최댓값에서 멈춤
    { key: 'PageDown', value: 1250, expected: 1200 }, // 최솟값에서 멈춤
    { key: 'ArrowRight', value: 1800, expected: 1800 },
    { key: 'Home', value: 1500, expected: 1200 },
    { key: 'End', value: 1500, expected: 1800 },
    { key: 'Enter', value: 1500, expected: null }, // 슬라이더 키가 아님
    { key: 'Tab', value: 1500, expected: null },
  ])('$key ($value, 범위 1200~1800) → $expected', ({ key, value, expected }) => {
    expect(valueForKey(key, value, 1200, 1800)).toBe(expected)
  })
})
