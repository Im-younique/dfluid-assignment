/**
 * 섹션 2 배경 이미지 정보. 서버(api/background.ts) 응답과 localStorage 저장값이 같은 모양이다.
 * 둘 다 바깥에서 들어온 값이라 `isStoredBackground`로 확인한 뒤에만 쓴다(docs/CONVENTIONS.md 4·7번).
 */
export type StoredBackground = {
  source: 'unsplash' | 'picsum'
  url: string
  alt: string
  authorName: string
  authorUrl: string
}

const SOURCES = ['unsplash', 'picsum'] as const

/** 이미지로 띄워도 되는 호스트. Picsum은 picsum.photos에서 fastly.picsum.photos로 리다이렉트한다. */
const IMAGE_HOSTS = ['images.unsplash.com', 'picsum.photos', 'fastly.picsum.photos']

/** 크레딧 링크로 걸어도 되는 호스트 */
const AUTHOR_HOSTS = ['unsplash.com', 'picsum.photos']

const isHttpsUrlOnHosts = (value: unknown, hosts: readonly string[]) => {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && hosts.includes(url.hostname)
  } catch {
    return false
  }
}

const isNonEmptyString = (value: unknown) => typeof value === 'string' && value.trim() !== ''

export const isStoredBackground = (value: unknown): value is StoredBackground => {
  if (typeof value !== 'object' || value === null) return false
  if (!('source' in value) || !SOURCES.some((source) => source === value.source)) return false
  if (!('url' in value) || !isHttpsUrlOnHosts(value.url, IMAGE_HOSTS)) return false
  if (!('alt' in value) || typeof value.alt !== 'string') return false
  if (!('authorName' in value) || !isNonEmptyString(value.authorName)) return false
  if (!('authorUrl' in value) || !isHttpsUrlOnHosts(value.authorUrl, AUTHOR_HOSTS)) return false
  return true
}
