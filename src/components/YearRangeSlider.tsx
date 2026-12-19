import { YEAR_MAX, YEAR_MIN } from '../lib/filterPlaces';
import { clampEnd, clampStart, isStartOnTop, valueToPercent } from '../lib/yearRange';

type YearRangeSliderProps = {
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
};

// 핸들 중심이 움직이는 구간: 양 끝에서 핸들 반지름만큼 안쪽(브라우저가 range 핸들을 이렇게 놓는다).
// 트랙·숫자를 같은 구간에 두면 left %만으로 핸들 중심과 맞는다(Zeplin: 트랙은 핸들 중심 사이).
const HANDLE_CENTER_INSET = 'calc(var(--spacing-slider-handle) / 2)';
const handleCenterArea = { left: HANDLE_CENTER_INSET, right: HANDLE_CENTER_INSET };

/**
 * 연도 범위 슬라이더(R4): 네이티브 input[type=range] 2개를 겹친다.
 * - 키보드(방향키·PageUp/Down·Home/End)·스크린리더 값 읽기는 브라우저가 처리한다.
 * - input 자체 트랙은 투명하고 핸들만 클릭을 받아(index.css .year-range-input) 두 핸들 모두 잡을 수 있다.
 * - 트랙·선택 구간·핸들 안 숫자는 같은 % 위치로 따로 그린다(핸들 안에는 글자를 넣을 수 없어서). 숫자는 화면용이라 aria-hidden.
 */
const YearRangeSlider = ({ from, to, onChange }: YearRangeSliderProps) => {
  const fromPercent = valueToPercent(from);
  const toPercent = valueToPercent(to);
  const valueText = `${from} to ${to}`;

  return (
    <fieldset className="flex h-filter-height w-full max-w-filter items-center rounded-full border border-filter-border px-filter-inset">
      <legend className="sr-only">Filter by year</legend>
      <div className="relative h-slider-handle w-full">
        <div aria-hidden="true" className="absolute inset-y-0" style={handleCenterArea}>
          {/* year-range-track·selected: 고대비 모드에서 다시 그리기 위한 이름(index.css) */}
          <div className="year-range-track absolute inset-x-0 top-1/2 h-slider-track -translate-y-1/2 bg-track" />
          <div
            className="year-range-selected absolute top-1/2 h-slider-track -translate-y-1/2 bg-ink"
            style={{ left: `${fromPercent}%`, width: `${toPercent - fromPercent}%` }}
          />
        </div>

        <input
          type="range"
          min={YEAR_MIN}
          max={YEAR_MAX}
          step={1}
          value={from}
          aria-label="Start year"
          aria-valuetext={valueText}
          onChange={(event) => onChange(clampStart(event.target.valueAsNumber, to), to)}
          className={`year-range-input absolute inset-0 h-full w-full ${isStartOnTop(from) ? 'z-10' : ''}`}
        />
        <input
          type="range"
          min={YEAR_MIN}
          max={YEAR_MAX}
          step={1}
          value={to}
          aria-label="End year"
          aria-valuetext={valueText}
          onChange={(event) => onChange(from, clampEnd(event.target.valueAsNumber, from))}
          className="year-range-input absolute inset-0 h-full w-full"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 font-exo text-slider leading-natural text-page"
          style={handleCenterArea}
        >
          <span className="absolute top-1/2 -translate-1/2" style={{ left: `${fromPercent}%` }}>
            {from}
          </span>
          <span className="absolute top-1/2 -translate-1/2" style={{ left: `${toPercent}%` }}>
            {to}
          </span>
        </div>
      </div>
    </fieldset>
  );
};

export default YearRangeSlider;
