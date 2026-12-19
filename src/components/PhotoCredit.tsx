import type { StoredBackground } from '../../shared/background';

/** Unsplash 가이드라인: Unsplash 링크에도 앱 이름(utm_source)과 utm_medium=referral (api/_lib/unsplash.ts와 같은 값) */
const UNSPLASH_HOME_URL = 'https://unsplash.com/?utm_source=Dfluid&utm_medium=referral';

const LINK_CLASS =
  'underline hover:text-on-image focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-image';

type PhotoCreditProps = { background: StoredBackground };

/**
 * 배경 사진 작가 크레딧. 위치는 쓰는 쪽(섹션)이 정한다.
 * Unsplash: "Photo by 작가 on Unsplash" / Picsum: 작가를 알 수 없어 "Photo from Lorem Picsum".
 */
const PhotoCredit = ({ background }: PhotoCreditProps) => {
  const authorLink = (
    <a href={background.authorUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {background.authorName}
    </a>
  );

  return (
    <p className="text-credit text-on-image-caption">
      {background.source === 'unsplash' ? (
        <>
          Photo by {authorLink} on{' '}
          <a
            href={UNSPLASH_HOME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASS}
          >
            Unsplash
          </a>
        </>
      ) : (
        <>Photo from {authorLink}</>
      )}
    </p>
  );
};

export default PhotoCredit;
