import NewsletterForm from '../components/NewsletterForm'

// 섹션 2: 배경 이미지(R2) + 뉴스레터 구독 폼(R3).
const NewsletterSection = () => {
  return (
    <section
      aria-labelledby="newsletter-title"
      className="relative h-section2-height overflow-hidden bg-newsletter-fallback"
    >
      {/*
        배경 층. R2에서 사진 <img>(object-cover)를 이 오버레이 앞에 넣는다.
        사진이 없을 때(로딩 전·실패)는 섹션 바탕색(bg-newsletter-fallback) 위에 오버레이가 겹쳐 글자 대비를 지킨다.
      */}
      <div aria-hidden="true" className="absolute inset-0 bg-overlay" />

      <div className="relative px-page-x pt-section2-top text-center">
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
    </section>
  )
}

export default NewsletterSection
