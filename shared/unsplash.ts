/** Unsplash에 등록한 앱 이름. 가이드라인상 Unsplash로 가는 링크에 utm_source로 붙인다 */
export const UNSPLASH_UTM_SOURCE = 'Dfluid';

/** Unsplash 가이드라인: Unsplash로 가는 링크(작가 프로필·Unsplash 홈)에 앱 이름과 utm_medium=referral */
export const withUnsplashReferral = (url: string): string => {
  const link = new URL(url);
  link.searchParams.set('utm_source', UNSPLASH_UTM_SOURCE);
  link.searchParams.set('utm_medium', 'referral');
  return link.toString();
};
