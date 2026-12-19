import { describe, expect, it } from 'vitest';
import { isStoredBackground } from '../../shared/background';
import { createPicsumBackground } from './picsumBackground';

describe('createPicsumBackground', () => {
  it.each([
    { random: () => 0, expectedUrl: 'https://picsum.photos/seed/0/1920/1080' },
    { random: () => 0.5, expectedUrl: 'https://picsum.photos/seed/89oqgw/1920/1080' },
  ])('주입한 난수로 seed가 고정된다 → $expectedUrl', ({ random, expectedUrl }) => {
    expect(createPicsumBackground(random).url).toBe(expectedUrl);
  });

  it('저장값 검사를 통과하는 Picsum 배경을 만든다', () => {
    const background = createPicsumBackground();
    expect(background.source).toBe('picsum');
    expect(background.authorName).toBe('Lorem Picsum');
    expect(isStoredBackground(background)).toBe(true);
  });

  it('부를 때마다 다른 seed를 만든다', () => {
    expect(createPicsumBackground().url).not.toBe(createPicsumBackground().url);
  });
});
