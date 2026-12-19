import { YEAR_MAX, YEAR_MIN } from './filterPlaces';

// 연도 → 트랙 위 위치(0~100%). 핸들·숫자·선택 구간이 모두 이 값으로 같은 자리에 놓인다.
export const valueToPercent = (year: number): number =>
  ((year - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100;

// 핸들이 서로 넘어가지 않게: 시작 연도는 끝 연도를, 끝 연도는 시작 연도를 넘지 못한다.
export const clampStart = (year: number, to: number): number => Math.min(year, to);
export const clampEnd = (year: number, from: number): number => Math.max(year, from);

/**
 * 두 핸들이 같은 값에 겹치면 위에 있는 input만 잡힌다. 움직일 수 있는 쪽을 위로 올린다:
 * 범위 오른쪽 절반이면 시작 핸들(왼쪽으로 갈 자리가 넓음), 왼쪽 절반이면 끝 핸들(오른쪽으로 갈 자리가 넓음).
 */
export const isStartOnTop = (from: number): boolean => from > (YEAR_MIN + YEAR_MAX) / 2;
