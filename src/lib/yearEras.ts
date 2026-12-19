import { YEAR_MAX, YEAR_MIN, type Era } from './filterPlaces'

// 연도 구간 슬라이더(YearRangeSlider, 4핸들 실험)의 계산만 모은 순수 함수.

/**
 * 이웃 핸들 사이 최소 간격(연도). 핸들 지름 40px ≈ 112년(트랙 356px에 1000년)이라
 * 100년 이상 띄우면 핸들 숫자가 겹치지 않고, 아래 깔린 핸들도 잡을 자리가 남는다.
 */
export const MIN_GAP = 100

// 연도 → 트랙 위 위치(0~100%). 핸들·숫자·구간이 모두 이 값으로 같은 자리에 놓인다.
export const valueToPercent = (year: number): number =>
  ((year - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100

// 구간 3개 → 핸들 값 4개(첫 구간 시작 + 각 구간 끝).
export const toBoundaries = (eras: readonly Era[]): number[] => [
  eras[0]?.from ?? YEAR_MIN,
  ...eras.map((era) => era.to),
]

// 핸들 index가 갈 수 있는 범위: 양 끝 핸들은 1000·2000까지, 나머지는 이웃 핸들에서 MIN_GAP 떨어진 곳까지.
export const boundaryLimits = (boundaries: readonly number[], index: number) => {
  const previous = boundaries[index - 1]
  const next = boundaries[index + 1]
  return {
    min: previous === undefined ? YEAR_MIN : previous + MIN_GAP,
    max: next === undefined ? YEAR_MAX : next - MIN_GAP,
  }
}

// 핸들 index를 year로 옮긴 결과. 범위를 넘으면 끝에 멈추고(교차 금지), 핸들 양쪽 구간의 경계가 함께 바뀐다.
export const moveBoundary = (eras: readonly Era[], index: number, year: number): Era[] => {
  const { min, max } = boundaryLimits(toBoundaries(eras), index)
  const value = Math.min(Math.max(year, min), max)
  return eras.map((era, eraIndex) => ({
    ...era,
    from: eraIndex === index ? value : era.from,
    to: eraIndex === index - 1 ? value : era.to,
  }))
}

// 구간 하나의 선택을 켜고 끈다.
export const toggleEra = (eras: readonly Era[], id: string): Era[] =>
  eras.map((era) => (era.id === id ? { ...era, isSelected: !era.isSelected } : era))

// 핸들 색: 맞닿은 구간(왼쪽·오른쪽) 중 하나라도 선택됐으면 검정, 아니면 회색(시안 1000·1300 검정 / 1700·2000 회색).
export const isBoundaryActive = (eras: readonly Era[], index: number): boolean =>
  eras[index - 1]?.isSelected === true || eras[index]?.isSelected === true
