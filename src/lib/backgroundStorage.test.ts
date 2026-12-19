import { afterEach, describe, expect, it, vi } from 'vitest';
import type { StoredBackground } from '../../shared/background';
import {
  BACKGROUND_STORAGE_KEY,
  clearStoredBackground,
  readStoredBackground,
  writeStoredBackground,
} from './backgroundStorage';

const background: StoredBackground = {
  source: 'picsum',
  url: 'https://picsum.photos/seed/abc/1920/1080',
  alt: 'Random photo from Lorem Picsum',
  authorName: 'Lorem Picsum',
  authorUrl: 'https://picsum.photos/',
};

describe('backgroundStorage', () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('저장한 값을 그대로 읽는다', () => {
    writeStoredBackground(background);
    expect(readStoredBackground()).toEqual(background);
  });

  it.each([
    { name: '저장값 없음', raw: null },
    { name: 'JSON 아님', raw: '{broken' },
    { name: '형식 불일치', raw: JSON.stringify({ url: 'https://picsum.photos/seed/a/1/1' }) },
    {
      name: '허용 안 된 호스트',
      raw: JSON.stringify({ ...background, url: 'https://evil.example.com/a.jpg' }),
    },
  ])('$name이면 null(다시 받기)', ({ raw }) => {
    if (raw !== null) window.localStorage.setItem(BACKGROUND_STORAGE_KEY, raw);
    expect(readStoredBackground()).toBeNull();
  });

  it('localStorage 접근이 막혀 있으면 읽기는 null, 쓰기는 오류 없이 넘어간다', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError');
    });

    expect(readStoredBackground()).toBeNull();
    expect(() => writeStoredBackground(background)).not.toThrow();
  });

  it('저장값을 지우면 다시 읽을 때 null(다음 방문에 새로 받기), 접근이 막혀도 오류 없음', () => {
    writeStoredBackground(background);
    clearStoredBackground();
    expect(readStoredBackground()).toBeNull();

    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    expect(() => clearStoredBackground()).not.toThrow();
  });
});
