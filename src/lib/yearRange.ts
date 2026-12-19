import { YEAR_MAX, YEAR_MIN } from './filterPlaces'

// 연도 범위 슬라이더(YearRangeSlider)의 계산만 모은 순수 함수. 화면·이벤트와 무관해 표로 테스트한다.

export type Handle = 'from' | 'to'

// PageUp/PageDown 한 번에 움직이는 연도: 범위(1000년)의 10% — 네이티브 range 입력과 같은 비율.
export const PAGE_STEP = 100

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

// 연도 → 트랙 왼쪽 끝부터의 위치(%). 핸들·선택 구간의 style.left에 쓴다.
export const valueToPercent = (value: number) => ((value - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100

// 트랙 위 위치(%) → 연도. step 1이라 반올림하고, 트랙 밖을 눌러도 범위 안으로 자른다.
export const percentToValue = (percent: number) =>
  clamp(Math.round(YEAR_MIN + (percent / 100) * (YEAR_MAX - YEAR_MIN)), YEAR_MIN, YEAR_MAX)

// 각 핸들이 갈 수 있는 범위: 두 핸들은 교차하지 않는다(시작 ≤ 끝).
export const handleBounds = (handle: Handle, from: number, to: number) =>
  handle === 'from' ? { min: YEAR_MIN, max: to } : { min: from, max: YEAR_MAX }

// 한 핸들을 value로 옮긴 결과. 다른 핸들을 넘어가려 하면 그 자리에서 멈춘다.
export const moveHandle = (handle: Handle, value: number, from: number, to: number) => {
  const { min, max } = handleBounds(handle, from, to)
  const next = clamp(value, min, max)
  return handle === 'from' ? { from: next, to } : { from, to: next }
}

// 트랙을 눌렀을 때 움직일 핸들: 가까운 쪽. 두 핸들이 겹쳐 있으면 누른 방향(왼쪽 → 시작, 오른쪽 → 끝).
export const pickHandle = (value: number, from: number, to: number): Handle => {
  if (value <= from) return 'from'
  if (value >= to) return 'to'
  return value - from < to - value ? 'from' : 'to'
}

// 키 → 새 값(WAI-ARIA slider 패턴). 슬라이더 키가 아니면 null(브라우저 기본 동작 유지).
export const valueForKey = (key: string, value: number, min: number, max: number) => {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return clamp(value + 1, min, max)
    case 'ArrowLeft':
    case 'ArrowDown':
      return clamp(value - 1, min, max)
    case 'PageUp':
      return clamp(value + PAGE_STEP, min, max)
    case 'PageDown':
      return clamp(value - PAGE_STEP, min, max)
    case 'Home':
      return min
    case 'End':
      return max
    default:
      return null
  }
}
