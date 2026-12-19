import type { ReactNode } from 'react';
import type { StoredBackground } from '../../shared/background';
import { withUnsplashReferral } from '../../shared/unsplash';

const UNSPLASH_HOME_URL = withUnsplashReferral('https://unsplash.com/');

type CreditLinkProps = { href: string; children: ReactNode };

/**
 * 새 탭으로 열리는 크레딧 링크. 화면에는 안 보이지만 스크린리더에는 새 탭으로 열린다고 알린다.
 * 띄어쓰기는 sr-only 안에 둔다 — 밖에 두면 밑줄이 이름 뒤 공백까지 그어진다.
 */
const CreditLink = ({ href, children }: CreditLinkProps) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="underline hover:text-on-image focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-image"
  >
    {children}
    <span className="sr-only"> (opens in new tab)</span>
  </a>
);

type PhotoCreditProps = { background: StoredBackground };

/**
 * 배경 사진 작가 크레딧. 위치는 쓰는 쪽(섹션)이 정한다.
 * Unsplash: "Photo by 작가 on Unsplash" / Picsum: 작가를 알 수 없어 "Photo from Lorem Picsum".
 */
const PhotoCredit = ({ background }: PhotoCreditProps) => {
  const authorLink = <CreditLink href={background.authorUrl}>{background.authorName}</CreditLink>;

  return (
    <p className="text-credit text-on-image-caption">
      {background.source === 'unsplash' ? (
        <>
          Photo by {authorLink} on <CreditLink href={UNSPLASH_HOME_URL}>Unsplash</CreditLink>
        </>
      ) : (
        <>Photo from {authorLink}</>
      )}
    </p>
  );
};

export default PhotoCredit;
