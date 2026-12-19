// background.ts는 요청 흐름만 맡고, Unsplash 응답 형태 판단은 여기서 한다.
import type { StoredBackground } from '../../shared/background.js';
import { withUnsplashReferral } from '../../shared/unsplash.js';
import { isHttpsUrlOnHosts } from '../../shared/url.js';

export type UnsplashPhoto = {
  rawUrl: string;
  alt: string | null;
  authorName: string;
  authorProfileUrl: string;
  downloadLocation: string;
};

const FALLBACK_ALT = 'Nature photo from Unsplash';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** download_location은 키를 실어 보내는 주소라 api.unsplash.com인지 꼭 확인한다(다른 곳으로 키가 새지 않게). */
export const parseUnsplashPhoto = (value: unknown): UnsplashPhoto | null => {
  if (!isRecord(value)) return null;
  const { urls, user, links } = value;
  const altDescription = value.alt_description;
  if (!isRecord(urls) || !isRecord(user) || !isRecord(links)) return null;
  if (!isRecord(user.links)) return null;

  const rawUrl = urls.raw;
  const authorName = user.name;
  const authorProfileUrl = user.links.html;
  const downloadLocation = links.download_location;

  if (!isHttpsUrlOnHosts(rawUrl, ['images.unsplash.com'])) return null;
  if (typeof authorName !== 'string' || authorName.trim() === '') return null;
  if (!isHttpsUrlOnHosts(authorProfileUrl, ['unsplash.com'])) return null;
  if (!isHttpsUrlOnHosts(downloadLocation, ['api.unsplash.com'])) return null;

  return {
    rawUrl,
    // 설명이 없는 사진은 alt_description이 null — 대체 문구로 채운다
    alt: typeof altDescription === 'string' ? altDescription : null,
    authorName,
    authorProfileUrl,
    downloadLocation,
  };
};

const withParams = (base: string, params: Record<string, string>) => {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url.toString();
};

/** 원본은 너무 커서 화면 폭에 맞춘 해상도·WebP로 줄여 받는다 */
export const toBackgroundResponse = (photo: UnsplashPhoto): StoredBackground => ({
  source: 'unsplash',
  url: withParams(photo.rawUrl, { w: '1920', q: '80', fm: 'webp', fit: 'crop' }),
  alt: photo.alt?.trim() || FALLBACK_ALT,
  authorName: photo.authorName,
  authorUrl: withUnsplashReferral(photo.authorProfileUrl),
});
