import { CONTINENTS } from '../data/places';
import type { ContinentFilterValue } from '../lib/filterPlaces';

const OPTIONS: readonly ContinentFilterValue[] = ['All', ...CONTINENTS];

type ContinentFilterProps = {
  value: ContinentFilterValue;
  onChange: (value: ContinentFilterValue) => void;
};

/**
 * 대륙 필터: 하나만 고르는 필터라 라디오 그룹(DECISIONS R4).
 * 네이티브 input[type=radio]를 써서 키보드 동작을 브라우저에 맡긴다:
 * Tab으로 그룹에 들어오면 선택된 항목에 포커스, 방향키(←→↑↓)로 이동과 동시에 선택, 끝에서 반대쪽으로 순환.
 * 라디오 원형은 숨기고(sr-only) label을 탭 모양으로 그린다. 상태 스타일은 has-checked / has-focus-visible.
 * 고대비 모드(forced-colors)는 배경색을 덮어써 선택 탭이 안 보이므로, 그때만 테두리로 선택을 표시한다.
 */
const ContinentFilter = ({ value, onChange }: ContinentFilterProps) => {
  return (
    <fieldset className="flex h-filter-height max-w-filter items-center gap-filter-inset rounded-full border border-filter-border px-filter-inset">
      <legend className="sr-only">Filter by continent</legend>
      {OPTIONS.map((option) => (
        <label
          key={option}
          className="flex h-tab-height cursor-pointer items-center rounded-full px-tab-x font-exo text-control has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink forced-colors:has-checked:border-2 forced-colors:has-checked:border-solid"
        >
          <input
            type="radio"
            name="continent"
            value={option}
            checked={option === value}
            onChange={() => onChange(option)}
            className="sr-only"
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
};

export default ContinentFilter;
