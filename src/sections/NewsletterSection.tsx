import { useState } from 'react';
import NewsletterForm from '../components/NewsletterForm';
import PhotoCredit from '../components/PhotoCredit';
import { usePersistentBackground } from '../hooks/usePersistentBackground';

// 섹션 2: 배경 이미지(R2) + 뉴스레터 구독 폼(R3).
const NewsletterSection = () => {
  const { background } = usePersistentBackground();
  // 이미지 주소가 깨졌으면(삭제된 사진 등) 사진 층과 크레딧을 빼고 바탕색으로 보여준다
  const [hasImageError, setHasImageError] = useState(false);
  const isPhotoShown = background !== null && !hasImageError;

  return (
    <section
      aria-labelledby="newsletter-title"
      className="relative h-section2-height overflow-hidden bg-newsletter-fallback"
    >
      {/*
        배경 층: 사진 → 오버레이(검정 50%).
        사진이 없을 때(로딩 전·실패)는 섹션 바탕색(bg-newsletter-fallback) 위에 오버레이가 겹쳐 글자 대비를 지킨다.
        사진은 글의 내용이 아닌 장식이라 alt=""(스크린리더가 읽지 않음).
      */}
      {isPhotoShown && (
        <img
          src={background.url}
          alt=""
          onError={() => setHasImageError(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-overlay" />

      <div className="relative mx-auto max-w-page px-page-x pt-section2-top text-center">
        <h2 id="newsletter-title" className="text-heading font-bold text-on-image">
          Sed ut perspiciatis unde omnis
        </h2>
        <p className="mt-section2-title-gap text-body text-on-image-body">
          There are many variations of passages of Lorem Ipsum available, but the majority have
          suffered alteration in some form, by injected humour, or randomised words which don&apos;t
          look even slightly believable. If you are going to use a passage of Lorem Ipsum, you need
          to be sure there isn&apos;t anything embarrassing hidden in the middle of text. All the
          Lorem Ipsum generators on the Internet tend to repeat predefined chunks as necessary.
        </p>
        <hr className="mt-section2-divider-gap border-divider" />
        <p className="mt-section2-divider-gap text-caption text-on-image-caption">
          Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque
          laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore.
        </p>
        <div className="mt-section2-form-gap">
          <NewsletterForm />
        </div>
      </div>

      {/*
        사진 작가 크레딧(Unsplash 가이드라인) — 디자인을 해치지 않게 오른쪽 아래 작게(11px, 지원자 결정).
        보이는 위치(마지막)와 Tab 순서를 맞추려고 내용 뒤에 둔다(absolute라 위치는 같음).
      */}
      {isPhotoShown && (
        <div className="absolute right-page-x bottom-4">
          <PhotoCredit background={background} />
        </div>
      )}
    </section>
  );
};

export default NewsletterSection;
