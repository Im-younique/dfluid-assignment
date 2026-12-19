import { useRef, useState } from 'react';
import ContinentFilter from '../components/ContinentFilter';
import EmptyState from '../components/EmptyState';
import PlaceCard from '../components/PlaceCard';
import YearRangeSlider from '../components/YearRangeSlider';
import { PLACES } from '../data/places';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { filterPlaces, INITIAL_FILTER, type PlaceFilter } from '../lib/filterPlaces';

/** 결과 개수 안내를 미루는 시간. 방향키를 누르고 있는 동안(연속 입력)에는 읽지 않는다 */
const ANNOUNCE_DELAY_MS = 500;

// 섹션 3 / R4: 대륙 + 연도 범위로 장소 카드를 거른다.
const PlacesSection = () => {
  // 필터 값만 state로 둔다. 결과는 PLACES와 필터에서 매번 계산(CONVENTIONS 3번).
  const [filter, setFilter] = useState<PlaceFilter>(INITIAL_FILTER);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const results = filterPlaces(PLACES, filter);
  const hasResults = results.length > 0;
  const announcedCount = useDebouncedValue(results.length, ANNOUNCE_DELAY_MS);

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
        필터를 바꾸면 결과 개수를 스크린리더에 알린다(화면에는 카드가 보이므로 sr-only).
        슬라이더를 누르고 있는 동안 매번 읽지 않도록, 멈춘 뒤 ANNOUNCE_DELAY_MS가 지나면 알린다.
      */}
      <p aria-live="polite" className="sr-only">
        {announcedCount === 1 ? '1 place found' : `${announcedCount} places found`}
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
