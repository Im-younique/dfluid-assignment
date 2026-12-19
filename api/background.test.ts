import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { waitUntil } from '@vercel/functions';
import { isStoredBackground } from '../shared/background.js';
import { GET } from './background.js';

vi.mock('@vercel/functions', () => ({ waitUntil: vi.fn() }));

// 실제 Unsplash는 절대 부르지 않는다 — fetch를 가짜로 바꿔 응답을 정한다.

const DOWNLOAD_LOCATION = 'https://api.unsplash.com/photos/abc/download?ixid=xyz';

const unsplashPhoto = (overrides: Record<string, unknown> = {}) => ({
  id: 'abc',
  alt_description: 'green forest under blue sky',
  urls: { raw: 'https://images.unsplash.com/photo-1?ixid=xyz', regular: 'ignored' },
  user: { name: 'Jane Doe', links: { html: 'https://unsplash.com/@jane' } },
  links: { download_location: DOWNLOAD_LOCATION },
  ...overrides,
});

const mockFetch = (...responses: Response[]) => {
  const fetchMock = vi.fn<typeof fetch>();
  for (const response of responses) fetchMock.mockResolvedValueOnce(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('GET /api/background', () => {
  beforeEach(() => {
    vi.stubEnv('UNSPLASH_ACCESS_KEY', 'test-key');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('필요한 필드만 골라 돌려준다', async () => {
    mockFetch(Response.json(unsplashPhoto()), new Response(null, { status: 200 }));

    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const body: unknown = await response.json();
    expect(body).toEqual({
      source: 'unsplash',
      url: 'https://images.unsplash.com/photo-1?ixid=xyz&w=1920&q=80&fm=webp&fit=crop',
      alt: 'green forest under blue sky',
      authorName: 'Jane Doe',
      authorUrl: 'https://unsplash.com/@jane?utm_source=Dfluid&utm_medium=referral',
    });
    // 타입은 공유하지만 값 규칙(허용 호스트 등)은 실행해야 안다 — 서버 응답이 클라이언트 검사를 통과하는지
    expect(isStoredBackground(body)).toBe(true);
  });

  it('Unsplash에 키와 버전 헤더를 실어 보낸다', async () => {
    const fetchMock = mockFetch(Response.json(unsplashPhoto()), new Response(null));

    await GET();

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toContain('query=nature');
    expect(String(url)).toContain('orientation=landscape');
    expect(String(url)).toContain('content_filter=high');
    expect(init?.headers).toMatchObject({
      Authorization: 'Client-ID test-key',
      'Accept-Version': 'v1',
    });
  });

  it('download_location 호출을 waitUntil에 맡긴다(Unsplash 가이드라인, 응답은 기다리지 않음)', async () => {
    const fetchMock = mockFetch(Response.json(unsplashPhoto()), new Response(null));

    await GET();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toBe(DOWNLOAD_LOCATION);
    expect(waitUntil).toHaveBeenCalledOnce();
  });

  it('download_location 호출이 실패해도 사진은 돌려준다', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(unsplashPhoto()))
      .mockRejectedValueOnce(new Error('network down'));
    vi.stubGlobal('fetch', fetchMock);

    const response = await GET();

    expect(response.status).toBe(200);
  });

  it('alt_description이 없으면 대체 문구를 쓴다', async () => {
    mockFetch(Response.json(unsplashPhoto({ alt_description: null })), new Response(null));

    const body: unknown = await (await GET()).json();

    expect(body).toMatchObject({ alt: 'Nature photo from Unsplash' });
  });

  it('키가 없으면 Unsplash를 부르지 않고 503', async () => {
    vi.stubEnv('UNSPLASH_ACCESS_KEY', '');
    const fetchMock = mockFetch();

    const response = await GET();

    expect(response.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { name: '한도 초과 429', status: 429 },
    { name: '키 오류·한도 초과 403', status: 403 },
    { name: '서버 오류 500', status: 500 },
  ])('$name이면 502, 내부 사정과 키를 응답에 담지 않는다', async ({ status }) => {
    mockFetch(new Response('Rate Limit Exceeded', { status }));

    const response = await GET();
    const text = await response.text();

    expect(response.status).toBe(502);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(JSON.parse(text)).toEqual({ error: 'background_unavailable' });
    expect(text).not.toContain('test-key');
  });

  it.each([
    { name: '배열', body: [] },
    { name: 'urls 없음', body: unsplashPhoto({ urls: undefined }) },
    { name: '작가 이름 빈 문자열', body: unsplashPhoto({ user: { name: '', links: {} } }) },
    {
      name: '이미지 호스트가 다름',
      body: unsplashPhoto({ urls: { raw: 'https://evil.example.com/a.jpg' } }),
    },
    {
      name: 'download_location이 Unsplash API가 아님(키 유출 방지)',
      body: unsplashPhoto({ links: { download_location: 'https://evil.example.com/steal' } }),
    },
  ])('응답 형태가 다르면($name) 502', async ({ body }) => {
    const fetchMock = mockFetch(Response.json(body));

    const response = await GET();

    expect(response.status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('네트워크 오류면 502', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')));

    const response = await GET();

    expect(response.status).toBe(502);
  });
});
