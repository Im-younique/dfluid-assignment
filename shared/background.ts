import { isHttpsUrlOnHosts } from './url.js';

/** 타입(`StoredBackground['source']`)과 검사가 같은 목록에서 나오게 한 곳에 둔다. */
const SOURCES = ['unsplash', 'picsum'] as const;

/**
 * 서버 응답과 클라이언트 localStorage 저장값이 같은 모양이라 여기 한 곳에 둔다.
 * 둘 다 바깥에서 들어온 값이라 `isStoredBackground`로 확인한 뒤에만 쓴다.
 */
export type StoredBackground = {
  source: (typeof SOURCES)[number];
  url: string;
  alt: string;
  authorName: string;
  authorUrl: string;
};

/** 이미지로 띄워도 되는 호스트. Picsum은 picsum.photos에서 fastly.picsum.photos로 리다이렉트한다. */
const IMAGE_HOSTS = ['images.unsplash.com', 'picsum.photos', 'fastly.picsum.photos'];

const AUTHOR_HOSTS = ['unsplash.com', 'picsum.photos'];

const isNonEmptyString = (value: unknown) => typeof value === 'string' && value.trim() !== '';

export const isStoredBackground = (value: unknown): value is StoredBackground => {
  if (typeof value !== 'object' || value === null) return false;
  if (!('source' in value) || !SOURCES.some((source) => source === value.source)) return false;
  if (!('url' in value) || !isHttpsUrlOnHosts(value.url, IMAGE_HOSTS)) return false;
  if (!('alt' in value) || typeof value.alt !== 'string') return false;
  if (!('authorName' in value) || !isNonEmptyString(value.authorName)) return false;
  if (!('authorUrl' in value) || !isHttpsUrlOnHosts(value.authorUrl, AUTHOR_HOSTS)) return false;
  return true;
};
