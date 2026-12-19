import { YEAR_MAX, YEAR_MIN, type Era } from '../lib/filterPlaces'
import {
  isBoundaryActive,
  moveBoundary,
  toBoundaries,
  toggleEra,
  valueToPercent,
} from '../lib/yearEras'

type YearRangeSliderProps = {
  eras: Era[]
  onChange: (eras: Era[]) => void
}

// 핸들 중심이 움직이는 구간: 양 끝에서 핸들 반지름만큼 안쪽(브라우저가 range 핸들을 이렇게 놓는다).
// 트랙·구간·숫자를 같은 구간에 두면 left %만으로 핸들 중심과 맞는다(Zeplin: 트랙은 핸들 중심 사이).
const HANDLE_CENTER_INSET = 'calc(var(--spacing-slider-handle) / 2)'
const handleCenterArea = { left: HANDLE_CENTER_INSET, right: HANDLE_CENTER_INSET }

/**
 * 연도 구간 슬라이더(R4, 4핸들 실험): 핸들 4개가 연도를 구간 3개로 나누고, 구간마다 선택을 켜고 끈다.
 * - 핸들: 네이티브 input[type=range] 4개를 겹친다(B안과 같은 방식). 키보드·스크린리더 값 읽기는 브라우저가 처리.
 *   input은 핸들만 클릭을 받으므로(index.css .year-range-input) 그 아래 구간 버튼을 누를 수 있다.
 * - 구간: <button aria-pressed> 3개. 누르면(클릭·Space·Enter) 선택이 뒤집힌다. 선택 = 검정, 아니면 회색.
 * - 핸들 색: 맞닿은 구간 중 하나라도 선택됐으면 검정, 아니면 회색(data-active → index.css).
 * - 핸들 안 숫자는 같은 % 위치에 겹쳐 그린 화면용(aria-hidden).
 */
const YearRangeSlider = ({ eras, onChange }: YearRangeSliderProps) => {
  const boundaries = toBoundaries(eras)

  return (
    <fieldset className="flex h-filter-height w-full max-w-filter items-center rounded-full border border-filter-border px-filter-inset">
      <legend className="sr-only">Filter by year</legend>
      <div className="relative h-slider-handle w-full">
        {/* 첫 핸들 앞·마지막 핸들 뒤까지 깔린 기본 트랙(회색) */}
        <div aria-hidden="true" className="absolute inset-y-0" style={handleCenterArea}>
          <div className="absolute inset-x-0 top-1/2 h-slider-track -translate-y-1/2 bg-track" />
        </div>

        {/* 구간 버튼: 핸들(z-10) 아래. 버튼 높이는 핸들만큼이라 얇은 트랙보다 누르기 쉽다 */}
        <div className="absolute inset-y-0" style={handleCenterArea}>
          {eras.map((era) => (
            <button
              key={era.id}
              type="button"
              aria-pressed={era.isSelected}
              aria-label={`Years ${era.from} to ${era.to}`}
              onClick={() => onChange(toggleEra(eras, era.id))}
              className="group absolute inset-y-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              style={{
                left: `${valueToPercent(era.from)}%`,
                width: `${valueToPercent(era.to) - valueToPercent(era.from)}%`,
              }}
            >
              <span className="absolute inset-x-0 top-1/2 h-slider-track -translate-y-1/2 bg-track group-aria-pressed:bg-ink" />
            </button>
          ))}
        </div>

        {boundaries.map((value, index) => (
          <input
            // 핸들 개수·순서는 고정(구간 3개 → 핸들 4개)이라 위치(index)가 곧 핸들의 정체성이다
            // oxlint-disable-next-line react/no-array-index-key -- 핸들은 추가·삭제·재정렬되지 않는 고정 4개
            key={index}
            type="range"
            min={YEAR_MIN}
            max={YEAR_MAX}
            step={1}
            value={value}
            aria-label={`Year boundary ${index + 1}`}
            data-active={isBoundaryActive(eras, index)}
            onChange={(event) => onChange(moveBoundary(eras, index, event.target.valueAsNumber))}
            className="year-range-input absolute inset-0 z-10 h-full w-full"
          />
        ))}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 font-exo text-slider leading-natural text-page"
          style={handleCenterArea}
        >
          {boundaries.map((value, index) => (
            <span
              // oxlint-disable-next-line react/no-array-index-key -- 위 핸들과 같은 고정 4개
              key={index}
              className="absolute top-1/2 -translate-1/2"
              style={{ left: `${valueToPercent(value)}%` }}
            >
              {value}
            </span>
          ))}
        </div>
      </div>
    </fieldset>
  )
}

export default YearRangeSlider
