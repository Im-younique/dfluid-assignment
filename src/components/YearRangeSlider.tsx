import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import {
  handleBounds,
  moveHandle,
  percentToValue,
  pickHandle,
  valueForKey,
  valueToPercent,
  type Handle,
} from '../lib/yearRange'

type YearRangeSliderProps = {
  from: number
  to: number
  onChange: (from: number, to: number) => void
}

// 드래그 중인 핸들. handle이 null이면 겹친 핸들을 잡은 상태 → 첫 이동 방향으로 정한다.
// grabOffset: 핸들 중심에서 벗어난 곳을 잡았을 때 핸들이 포인터로 튀지 않게 하는 차이(연도).
type Drag = { handle: Handle | null; grabOffset: number }

const HANDLE_LABELS: Record<Handle, string> = { from: 'Start year', to: 'End year' }

/**
 * 연도 범위 슬라이더(R4): 직접 만든 role="slider" 핸들 2개(WAI-ARIA 다중 핸들 슬라이더 패턴).
 * - 포인터: 바깥 틀 전체가 누름 영역. 핸들을 잡으면 그 핸들을, 트랙을 누르면 가까운 핸들을 옮긴다.
 *   setPointerCapture로 포인터가 틀 밖으로 나가도 드래그가 이어지고, 움직이는 동안 바로 onChange(즉시 필터).
 * - 키보드: 방향키 ±1, PageUp/PageDown ±100, Home/End는 그 핸들이 갈 수 있는 끝.
 * - 계산(위치↔연도, 교차 금지)은 lib/yearRange.ts 순수 함수.
 */
const YearRangeSlider = ({ from, to, onChange }: YearRangeSliderProps) => {
  const railRef = useRef<HTMLDivElement>(null)
  const handleRefs = useRef<Record<Handle, HTMLDivElement | null>>({ from: null, to: null })
  const dragRef = useRef<Drag | null>(null)
  const values: Record<Handle, number> = { from, to }

  const valueAtPointer = (clientX: number) => {
    const rail = railRef.current
    if (!rail) return null
    const rect = rail.getBoundingClientRect()
    return percentToValue(((clientX - rect.left) / rect.width) * 100)
  }

  const move = (handle: Handle, value: number) => {
    const next = moveHandle(handle, value, from, to)
    if (next.from !== from || next.to !== to) onChange(next.from, next.to)
  }

  const handlePointerDown = (event: PointerEvent<HTMLFieldSetElement>) => {
    if (event.button !== 0) return
    const value = valueAtPointer(event.clientX)
    if (value === null) return
    event.preventDefault() // 텍스트 선택·포커스 이동 대신 아래에서 핸들에 포커스
    event.currentTarget.setPointerCapture(event.pointerId)

    const grabbed =
      event.target instanceof HTMLElement ? event.target.closest('[data-handle]') : null
    const grabbedHandle = grabbed?.getAttribute('data-handle')
    if (grabbedHandle === 'from' || grabbedHandle === 'to') {
      dragRef.current = {
        handle: from === to ? null : grabbedHandle,
        grabOffset: value - values[grabbedHandle],
      }
      handleRefs.current[grabbedHandle]?.focus()
      return
    }

    const handle = pickHandle(value, from, to)
    dragRef.current = { handle, grabOffset: 0 }
    handleRefs.current[handle]?.focus()
    move(handle, value)
  }

  const handlePointerMove = (event: PointerEvent<HTMLFieldSetElement>) => {
    const drag = dragRef.current
    const pointerValue = valueAtPointer(event.clientX)
    if (!drag || pointerValue === null) return
    const value = pointerValue - drag.grabOffset

    if (drag.handle === null) {
      if (value === from) return
      drag.handle = pickHandle(value, from, to)
      handleRefs.current[drag.handle]?.focus()
    }
    move(drag.handle, value)
  }

  const handlePointerEnd = () => {
    dragRef.current = null
  }

  const handleKeyDown = (handle: Handle) => (event: KeyboardEvent<HTMLDivElement>) => {
    const { min, max } = handleBounds(handle, from, to)
    const value = valueForKey(event.key, values[handle], min, max)
    if (value === null) return
    event.preventDefault() // 방향키·PageUp/Down·Home/End의 페이지 스크롤 막기
    move(handle, value)
  }

  return (
    <fieldset
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className="flex h-filter-height w-full max-w-filter cursor-pointer touch-none items-center rounded-full border border-filter-border px-filter-inset select-none"
    >
      <legend className="sr-only">Filter by year</legend>
      {/* 트랙: 양 끝 핸들 중심 사이(Zeplin). 회색 바탕 위에 선택 구간만 검정 */}
      <div
        ref={railRef}
        className="relative mx-slider-rail-inset h-slider-track flex-1 rounded-full bg-track"
      >
        <div
          className="absolute inset-y-0 rounded-full bg-ink"
          style={{ left: `${valueToPercent(from)}%`, right: `${100 - valueToPercent(to)}%` }}
        />
        {(['from', 'to'] as const).map((handle) => {
          const { min, max } = handleBounds(handle, from, to)
          return (
            <div
              key={handle}
              ref={(element) => {
                handleRefs.current[handle] = element
              }}
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 이 브랜치(A안)는 input[type=range] 대신 직접 만든 슬라이더를 비교하는 것이 목적. 핸들 안 숫자·트랙 모양을 자유롭게 그리기 위해 ARIA slider 패턴으로 구현
              role="slider"
              tabIndex={0}
              data-handle={handle}
              aria-label={HANDLE_LABELS[handle]}
              aria-orientation="horizontal"
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={values[handle]}
              // 일부 스크린리더는 valuetext가 없으면 값을 %로 읽는다 → 연도를 그대로 읽게
              aria-valuetext={String(values[handle])}
              onKeyDown={handleKeyDown(handle)}
              className="absolute top-1/2 flex size-slider-handle -translate-1/2 cursor-grab items-center justify-center rounded-full bg-ink font-exo text-slider leading-natural text-page focus:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:cursor-grabbing"
              style={{ left: `${valueToPercent(values[handle])}%` }}
            >
              {values[handle]}
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

export default YearRangeSlider
