import NewsletterForm from '../components/NewsletterForm';
import PhotoCredit from '../components/PhotoCredit';
import { usePersistentBackground } from '../hooks/usePersistentBackground';

const NewsletterSection = () => {
  const { background, discardBrokenBackground } = usePersistentBackground();

  return (
    <section
      aria-labelledby="newsletter-title"
      className="relative min-h-section2-height overflow-hidden bg-newsletter-fallback"
    >
      {/*
        사진이 없을 때(로딩 전·실패)도 바탕색 위에 오버레이가 겹쳐 글자 대비가 유지된다.
        사진은 내용이 아닌 장식이라 alt="".
      */}
      {background && (
        <img
          src={background.url}
          alt=""
          onError={discardBrokenBackground}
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
        크레딧은 Unsplash 가이드라인상 필요하지만 시안에 없어 오른쪽 아래에 작게 둔다.
        보이는 위치(마지막)와 Tab 순서를 맞추려고 내용 뒤에 둔다.
      */}
      {background && (
        <div className="absolute right-page-x bottom-4">
          <PhotoCredit background={background} />
        </div>
      )}
    </section>
  );
};

export default NewsletterSection;
