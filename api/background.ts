import { parseUnsplashPhoto, toBackgroundResponse } from './_lib/unsplash.js'

/**
 * GET /api/background — 섹션 2 배경으로 쓸 Unsplash 랜덤 자연 사진 하나.
 * Access Key는 여기서만 읽는다(브라우저 번들에 넣지 않음, docs/CONVENTIONS.md 7번).
 * 실패하면 이유를 감춘 오류 JSON을 돌려주고, 클라이언트가 Picsum으로 대체한다.
 * GET만 내보내므로 다른 메서드는 Vercel이 405로 응답한다.
 */

const RANDOM_PHOTO_URL =
  'https://api.unsplash.com/photos/random?query=nature&orientation=landscape&content_filter=high'

/** Unsplash가 늦게 답하면 기다리지 않고 대체 이미지로 넘어가게 */
const UPSTREAM_TIMEOUT_MS = 5000

const json = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

const unavailable = (status: 502 | 503) => json({ error: 'background_unavailable' }, status)

/**
 * Unsplash 가이드라인: 사진을 "사용"하면 download_location을 호출해 다운로드 수를 올린다.
 * 실패해도 사진은 이미 받았으니 응답을 망치지 않는다.
 */
const trackDownload = async (downloadLocation: string, headers: Record<string, string>) => {
  try {
    await fetch(downloadLocation, { headers, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) })
  } catch {
    // 통계용 호출이라 무시
  }
}

export async function GET(_request: Request): Promise<Response> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY
  if (!accessKey) return unavailable(503)

  const headers = { Authorization: `Client-ID ${accessKey}`, 'Accept-Version': 'v1' }

  try {
    const upstream = await fetch(RANDOM_PHOTO_URL, {
      headers,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    })
    // 403(한도 초과·키 오류), 429, 5xx 모두 같은 응답 — 내부 사정은 클라이언트에 알리지 않는다
    if (!upstream.ok) return unavailable(502)

    const photo = parseUnsplashPhoto(await upstream.json())
    if (!photo) return unavailable(502)

    await trackDownload(photo.downloadLocation, headers)
    return json(toBackgroundResponse(photo), 200)
  } catch {
    // 네트워크 오류·시간 초과·JSON 파싱 실패
    return unavailable(502)
  }
}
