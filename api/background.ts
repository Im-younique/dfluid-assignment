/**
 * GET /api/background — 섹션 2 배경으로 쓸 Unsplash 랜덤 자연 사진 하나.
 * Access Key는 여기서만 읽는다(브라우저 번들에 넣지 않음, docs/CONVENTIONS.md 7번).
 * 실패하면 이유를 감춘 오류 JSON을 돌려주고, 클라이언트가 Picsum으로 대체한다.
 * GET만 내보내므로 다른 메서드는 Vercel이 405로 응답한다.
 */
import { waitUntil } from '@vercel/functions';
import { parseUnsplashPhoto, toBackgroundResponse, type UnsplashPhoto } from './_lib/unsplash.js';

const RANDOM_PHOTO_URL =
  'https://api.unsplash.com/photos/random?query=nature&orientation=landscape&content_filter=high';

/** Unsplash가 늦게 답하면 기다리지 않고 대체 이미지로 넘어가게 */
const UPSTREAM_TIMEOUT_MS = 5000;

const json = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const unavailable = (status: 502 | 503) => json({ error: 'background_unavailable' }, status);

const fetchUnsplash = (url: string, accessKey: string) =>
  fetch(url, {
    headers: { Authorization: `Client-ID ${accessKey}`, 'Accept-Version': 'v1' },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });

/** 오류 상태(403 한도 초과·429·5xx)·네트워크 오류·시간 초과·형식 불일치 모두 null */
const fetchRandomPhoto = async (accessKey: string): Promise<UnsplashPhoto | null> => {
  try {
    const response = await fetchUnsplash(RANDOM_PHOTO_URL, accessKey);
    if (!response.ok) return null;
    return parseUnsplashPhoto(await response.json());
  } catch {
    return null;
  }
};

/**
 * Unsplash 가이드라인: 사진을 "사용"하면 download_location을 호출해 다운로드 수를 올린다.
 * 통계용이라 응답을 기다리게 하지 않고, 실패해도 무시한다.
 */
const trackDownload = async (downloadLocation: string, accessKey: string) => {
  try {
    await fetchUnsplash(downloadLocation, accessKey);
  } catch {
    // 무시
  }
};

export async function GET(): Promise<Response> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) return unavailable(503);

  // 실패 이유는 클라이언트에 알리지 않고 모두 502
  const photo = await fetchRandomPhoto(accessKey);
  if (!photo) return unavailable(502);

  // 응답을 먼저 보내고 기록은 뒤에서. 서버리스는 응답 뒤 함수가 멈출 수 있어 waitUntil로 끝까지 살려 둔다
  waitUntil(trackDownload(photo.downloadLocation, accessKey));
  return json(toBackgroundResponse(photo), 200);
}
