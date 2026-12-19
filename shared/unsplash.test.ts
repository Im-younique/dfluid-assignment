import { describe, expect, it } from 'vitest';
import { withUnsplashReferral } from './unsplash.js';

describe('withUnsplashReferral', () => {
  it('앱 이름(utm_source)과 utm_medium=referral을 붙인다', () => {
    expect(withUnsplashReferral('https://unsplash.com/')).toBe(
      'https://unsplash.com/?utm_source=Dfluid&utm_medium=referral',
    );
  });

  it('기존 쿼리는 두고, 같은 이름의 값은 덮어쓴다', () => {
    expect(withUnsplashReferral('https://unsplash.com/@jane?ref=x&utm_source=other')).toBe(
      'https://unsplash.com/@jane?ref=x&utm_source=Dfluid&utm_medium=referral',
    );
  });
});
