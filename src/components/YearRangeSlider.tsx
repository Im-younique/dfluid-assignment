import { useState } from 'react';
import { YEAR_MAX, YEAR_MIN } from '../lib/filterPlaces';
import { clampEnd, clampStart, isStartOnTop, valueToPercent, type Handle } from '../lib/yearRange';

type YearRangeSliderProps = {
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
};

// 브라우저는 range 핸들 중심을 양 끝에서 반지름만큼 안쪽까지만 움직인다.
// 트랙·숫자를 같은 구간에 두어야 left %만으로 핸들 중심과 맞는다.
const HANDLE_CENTER_INSET = 'calc(var(--spacing-slider-handle) / 2)';
const handleCenterArea = { left: HANDLE_CENTER_INSET, right: HANDLE_CENTER_INSET };

/**
 * 네이티브 range 2개를 겹친다 — 키보드 조작·스크린리더 값 읽기를 브라우저가 처리하게.
 * input 트랙은 투명하고 핸들만 클릭을 받아야 겹친 두 핸들을 모두 잡을 수 있다.
 * 핸들 안에는 글자를 넣을 수 없어 숫자를 따로 그리고, 화면용이라 aria-hidden.
 */
const YearRangeSlider = ({ from, to, onChange }: YearRangeSliderProps) => {
  const fromPercent = valueToPercent(from);
  const toPercent = valueToPercent(to);
  const valueText = `${from} to ${to}`;
  // 마우스로 누르거나 키보드로 포커스한 핸들 — 위에 올릴 핸들을 정한다
  const [lastHandle, setLastHandle] = useState<Handle | null>(null);
  const startOnTop = isStartOnTop(from, to, lastHandle);

  // 숫자 순서를 핸들 위아래와 맞춘다 — 나중에 그린 숫자의 원이 먼저 그린 숫자를 가린다.
  const startLabel = { key: 'start', year: from, percent: fromPercent };
  const endLabel = { key: 'end', year: to, percent: toPercent };
  const labels = startOnTop ? [endLabel, startLabel] : [startLabel, endLabel];

  return (
    <fieldset className="flex h-filter-height w-full max-w-filter items-center rounded-full border border-filter-border px-filter-inset">
      <legend className="sr-only">Filter by year</legend>
      <div className="year-range relative h-slider-handle w-full">
        <div aria-hidden="true" className="absolute inset-y-0" style={handleCenterArea}>
          {/* year-range-track·selected: 고대비 모드에서 CSS가 다시 그리려고 찾는 이름 */}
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
          data-handle="start"
          aria-valuetext={valueText}
          onPointerDown={() => setLastHandle('start')}
          onFocus={() => setLastHandle('start')}
          onChange={(event) => onChange(clampStart(event.target.valueAsNumber, to), to)}
          className={`year-range-input absolute inset-0 h-full w-full ${startOnTop ? 'z-10' : ''}`}
        />
        <input
          type="range"
          min={YEAR_MIN}
          max={YEAR_MAX}
          step={1}
          value={to}
          aria-label="End year"
          data-handle="end"
          aria-valuetext={valueText}
          onPointerDown={() => setLastHandle('end')}
          onFocus={() => setLastHandle('end')}
          onChange={(event) => onChange(from, clampEnd(event.target.valueAsNumber, from))}
          className="year-range-input absolute inset-0 h-full w-full"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 font-exo text-slider leading-natural text-page"
          style={handleCenterArea}
        >
          {/*
            숫자마다 핸들과 같은 검정 원을 깐다 — 핸들이 겹치면 위 핸들의 숫자가 아래 숫자를 가려 글자가 겹치지 않는다.
            year-range-label·data-handle: 고대비 모드와 포커스 링을 CSS가 그리려고 찾는 이름.
          */}
          {labels.map((label) => (
            <span
              key={label.key}
              data-handle={label.key}
              className="year-range-label absolute top-1/2 grid size-slider-handle -translate-1/2 place-items-center rounded-full bg-ink"
              style={{ left: `${label.percent}%` }}
            >
              {label.year}
            </span>
          ))}
        </div>
      </div>
    </fieldset>
  );
};

export default YearRangeSlider;
