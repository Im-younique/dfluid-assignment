import { CONTINENTS } from '../data/places';
import type { ContinentFilterValue } from '../lib/filterPlaces';

const OPTIONS: readonly ContinentFilterValue[] = ['All', ...CONTINENTS];

type ContinentFilterProps = {
  value: ContinentFilterValue;
  onChange: (value: ContinentFilterValue) => void;
};

/**
 * 탭처럼 보이지만 하나만 고르는 필터라 라디오 그룹이다(tablist는 탭마다 패널이 있어야 한다).
 * 네이티브 radio라 Tab 진입·방향키 이동과 선택·순환을 브라우저가 처리한다.
 * 고대비 모드는 배경색을 덮어써 선택 탭이 안 보이므로, 그때만 테두리로 선택을 표시한다.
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
