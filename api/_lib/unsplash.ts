// Unsplash 응답 검사와 클라이언트용 필드 고르기. 함수(background.ts)는 흐름만, 형태 판단은 여기서.

/** 클라이언트에 돌려주는 필드만. src/lib/background.ts의 StoredBackground와 같은 모양이어야 한다. */
export type BackgroundResponse = {
  source: 'unsplash'
  url: string
  alt: string
  authorName: string
  authorUrl: string
}

/** Unsplash 응답 중 이 함수가 쓰는 필드만 */
export type UnsplashPhoto = {
  rawUrl: string
  alt: string | null
  authorName: string
  authorProfileUrl: string
  downloadLocation: string
}

/** Unsplash 가이드라인: 작가·Unsplash 링크에 앱 이름(utm_source)과 utm_medium=referral을 붙인다 */
export const UNSPLASH_UTM_SOURCE = 'Dfluid' // Unsplash에 등록한 앱 이름과 같게 (가이드라인)

const FALLBACK_ALT = 'Nature photo from Unsplash'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isHttpsUrlOnHost = (value: unknown, host: string): value is string => {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === host
  } catch {
    return false
  }
}

/**
 * Unsplash `/photos/random` 응답에서 필요한 필드를 꺼낸다. 형태가 다르면 null.
 * download_location은 키를 실어 보내는 주소라 api.unsplash.com인지 꼭 확인한다(다른 곳으로 키가 새지 않게).
 */
export const parseUnsplashPhoto = (value: unknown): UnsplashPhoto | null => {
  if (!isRecord(value)) return null
  const { urls, user, links } = value
  const altDescription = value.alt_description
  if (!isRecord(urls) || !isRecord(user) || !isRecord(links)) return null
  if (!isRecord(user.links)) return null

  const rawUrl = urls.raw
  const authorName = user.name
  const authorProfileUrl = user.links.html
  const downloadLocation = links.download_location

  if (!isHttpsUrlOnHost(rawUrl, 'images.unsplash.com')) return null
  if (typeof authorName !== 'string' || authorName.trim() === '') return null
  if (!isHttpsUrlOnHost(authorProfileUrl, 'unsplash.com')) return null
  if (!isHttpsUrlOnHost(downloadLocation, 'api.unsplash.com')) return null

  return {
    rawUrl,
    // 설명이 없는 사진은 alt_description이 null — 대체 문구로 채운다
    alt: typeof altDescription === 'string' ? altDescription : null,
    authorName,
    authorProfileUrl,
    downloadLocation,
  }
}

const withParams = (base: string, params: Record<string, string>) => {
  const url = new URL(base)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
  return url.toString()
}

/** 화면 폭(1680px)에 맞춘 해상도·WebP로 줄인 이미지 주소와 가이드라인 링크를 만든다 */
export const toBackgroundResponse = (photo: UnsplashPhoto): BackgroundResponse => ({
  source: 'unsplash',
  url: withParams(photo.rawUrl, { w: '1920', q: '80', fm: 'webp', fit: 'crop' }),
  alt: photo.alt?.trim() || FALLBACK_ALT,
  authorName: photo.authorName,
  authorUrl: withParams(photo.authorProfileUrl, {
    utm_source: UNSPLASH_UTM_SOURCE,
    utm_medium: 'referral',
  }),
})
