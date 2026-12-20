import { useRef, useState } from 'react';
import ContinentFilter from '../components/ContinentFilter';
import EmptyState from '../components/EmptyState';
import PlaceCard from '../components/PlaceCard';
import YearRangeSlider from '../components/YearRangeSlider';
import { PLACES } from '../data/places';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import {
  describeResults,
  filterPlaces,
  INITIAL_FILTER,
  type PlaceFilter,
} from '../lib/filterPlaces';

const ANNOUNCE_DELAY_MS = 500;

const PlacesSection = () => {
  // 결과를 state로 따로 두면 필터와 어긋날 수 있어 매번 계산한다.
  const [filter, setFilter] = useState<PlaceFilter>(INITIAL_FILTER);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const results = filterPlaces(PLACES, filter);
  const hasResults = results.length > 0;
  const announcement = useDebouncedValue(
    describeResults(results.length, filter),
    ANNOUNCE_DELAY_MS,
  );

  const handleReset = () => {
    setFilter(INITIAL_FILTER);
    // 누른 초기화 버튼이 결과 없음 화면과 함께 사라지므로, 포커스를 섹션 제목으로 옮겨 잃지 않게 한다.
    titleRef.current?.focus();
  };

  return (
    <section
      aria-labelledby="places-title"
      className="mx-auto max-w-page px-page-x pt-section-top pb-section3-bottom"
    >
      <h2
        id="places-title"
        ref={titleRef}
        tabIndex={-1}
        className="max-w-title font-exo text-title"
      >
        Duis tincidunt ut ligula vitae mollis.
      </h2>

      <div className="mt-title-to-filters flex gap-column-gap">
        <ContinentFilter
          value={filter.continent}
          onChange={(continent) => setFilter((current) => ({ ...current, continent }))}
        />
        <YearRangeSlider
          from={filter.from}
          to={filter.to}
          onChange={(from, to) => setFilter((current) => ({ ...current, from, to }))}
        />
      </div>

      {/*
        필터를 바꾸면 결과 개수와 조건을 스크린리더에 알린다(화면에는 카드가 보이므로 sr-only).
        슬라이더를 누르고 있는 동안 매번 읽지 않도록, 멈춘 뒤 ANNOUNCE_DELAY_MS가 지나면 알린다.
      */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="mt-filters-to-cards">
        {hasResults ? (
          <ul className="grid grid-cols-4 gap-column-gap">
            {results.map((place) => (
              <li key={place.id}>
                <PlaceCard place={place} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState onReset={handleReset} />
        )}
      </div>
    </section>
  );
};

export default PlacesSection;
