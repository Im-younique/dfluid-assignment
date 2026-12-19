import type { Place } from '../data/places';

type PlaceCardProps = { place: Place };

// 장소 카드: 제목행(나라, 이름 / 연도) → 이미지 → 본문(6줄까지). 값은 REQUIREMENTS "카드 내부" 행.
const PlaceCard = ({ place }: PlaceCardProps) => {
  return (
    <article className="h-full min-h-card-min-height rounded-card bg-card p-card-pad pt-card-pad-top forced-colors:border">
      <div className="flex items-baseline justify-between gap-column-gap text-control leading-natural">
        <h3 className="font-bold">
          {place.country}, {place.name}
        </h3>
        {/* 숫자만 읽히면 무슨 연도인지 모르므로 스크린리더에만 앞말을 붙인다 */}
        <p>
          <span className="sr-only">Construction began in </span>
          {place.year}
        </p>
      </div>
      {/* 화면 아래쪽 이미지라 지연 로딩. aspect-card-image로 자리를 미리 잡아 레이아웃 밀림을 막는다 */}
      <img
        src={place.image}
        alt={place.imageAlt}
        loading="lazy"
        decoding="async"
        className="mt-card-title-gap aspect-card-image w-full rounded-card-image object-cover"
      />
      <p className="mt-card-image-gap line-clamp-6 text-card-body leading-natural">
        {place.description}
      </p>
    </article>
  );
};

export default PlaceCard;
