import { YEAR_MAX, YEAR_MIN } from './filterPlaces';

// 핸들·숫자·선택 구간이 모두 이 값으로 위치를 정해야 서로 어긋나지 않는다.
export const valueToPercent = (year: number): number =>
  ((year - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100;

export const clampStart = (year: number, to: number): number => Math.min(year, to);
export const clampEnd = (year: number, from: number): number => Math.max(year, from);

/**
 * 두 핸들이 같은 값에 겹치면 위에 있는 input만 잡히므로 움직일 자리가 넓은 쪽을 위로 올린다:
 * 오른쪽 절반이면 시작 핸들(왼쪽이 넓음), 왼쪽 절반이면 끝 핸들(오른쪽이 넓음).
 */
export const isStartOnTop = (from: number): boolean => from > (YEAR_MIN + YEAR_MAX) / 2;
