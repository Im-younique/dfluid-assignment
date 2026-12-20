import { describe, expect, it } from 'vitest';
import { clampEnd, clampStart, isStartOnTop, valueToPercent } from './yearRange';

describe('valueToPercent', () => {
  it.each([
    [1000, 0],
    [1250, 25],
    [1500, 50],
    [2000, 100],
  ])('%i년 → %i%', (year, percent) => {
    expect(valueToPercent(year)).toBe(percent);
  });
});

describe('clampStart', () => {
  it.each([
    { year: 1200, to: 1500, expected: 1200 }, // 끝보다 작으면 그대로
    { year: 1500, to: 1500, expected: 1500 }, // 같은 값까지는 허용
    { year: 1600, to: 1500, expected: 1500 }, // 끝을 넘으면 끝에 멈춤
  ])('시작 $year, 끝 $to → $expected', ({ year, to, expected }) => {
    expect(clampStart(year, to)).toBe(expected);
  });
});

describe('clampEnd', () => {
  it.each([
    { year: 1800, from: 1500, expected: 1800 },
    { year: 1500, from: 1500, expected: 1500 },
    { year: 1400, from: 1500, expected: 1500 }, // 시작보다 작아지면 시작에 멈춤
  ])('끝 $year, 시작 $from → $expected', ({ year, from, expected }) => {
    expect(clampEnd(year, from)).toBe(expected);
  });
});

describe('isStartOnTop', () => {
  it.each([
    [1000, false],
    [1500, false], // 정확히 가운데는 끝 핸들이 위
    [1501, true],
    [2000, true],
  ])('두 값이 같으면(%i) 움직일 자리가 넓은 쪽이 위 → 시작이 위: %s', (year, expected) => {
    // 마지막으로 잡은 핸들과 상관없이 같은 결과여야 겹친 채로 빠져나올 수 있다
    expect(isStartOnTop(year, year, 'start')).toBe(expected);
    expect(isStartOnTop(year, year, 'end')).toBe(expected);
  });

  it('값이 다르면 마지막으로 잡은 핸들이 위', () => {
    expect(isStartOnTop(1300, 1500, 'start')).toBe(true);
    expect(isStartOnTop(1600, 1700, 'end')).toBe(false);
  });

  it('아직 아무 핸들도 잡지 않았으면 위치로 정한다', () => {
    expect(isStartOnTop(1300, 1500, null)).toBe(false);
    expect(isStartOnTop(1600, 1700, null)).toBe(true);
  });
});
