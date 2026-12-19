import { StrictMode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoredBackground } from '../../shared/background';
import { BACKGROUND_STORAGE_KEY } from '../lib/backgroundStorage';

const unsplashBackground: StoredBackground = {
  source: 'unsplash',
  url: 'https://images.unsplash.com/photo-1?w=1920&q=80&fm=webp&fit=crop',
  alt: 'green forest',
  authorName: 'Jane Doe',
  authorUrl: 'https://unsplash.com/@jane?utm_source=Dfluid&utm_medium=referral',
};

const storedValue = () => {
  const raw = window.localStorage.getItem(BACKGROUND_STORAGE_KEY);
  return raw === null ? null : JSON.parse(raw);
};

/**
 * 훅 모듈은 진행 중 요청(Promise)을 모듈 변수에 보관한다. 테스트끼리 섞이지 않게
 * 매번 모듈을 새로 불러온다(테스트 전용 초기화 함수를 내보내지 않기 위해).
 */
const renderBackgroundHook = async ({ strict = false } = {}) => {
  const { usePersistentBackground } = await import('./usePersistentBackground');
  return renderHook(() => usePersistentBackground(), { wrapper: strict ? StrictMode : undefined });
};

const mockFetch = (response: Response | Error) => {
  const fetchMock = vi.fn<typeof fetch>();
  if (response instanceof Error) fetchMock.mockRejectedValue(response);
  else fetchMock.mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('usePersistentBackground', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('저장값이 있으면 첫 렌더부터 그 값을 쓰고 요청하지 않는다', async () => {
    window.localStorage.setItem(BACKGROUND_STORAGE_KEY, JSON.stringify(unsplashBackground));
    const fetchMock = mockFetch(Response.json({}));

    const { result } = await renderBackgroundHook();

    expect(result.current.background).toEqual(unsplashBackground);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('저장값이 없으면 한 번 받아서 저장한다(StrictMode 이중 실행에도 1회)', async () => {
    const fetchMock = mockFetch(Response.json(unsplashBackground));

    const { result } = await renderBackgroundHook({ strict: true });

    expect(result.current.background).toBeNull();
    await waitFor(() => expect(result.current.background).toEqual(unsplashBackground));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/api/background');
    expect(storedValue()).toEqual(unsplashBackground);
  });

  it.each([
    { name: '서버 오류(502)', response: Response.json({ error: 'x' }, { status: 502 }) },
    { name: '네트워크 오류', response: new Error('offline') },
    {
      name: '형식 불일치',
      response: Response.json({ ...unsplashBackground, url: 'https://evil.example.com/a.jpg' }),
    },
  ])('$name이면 Picsum 대체 이미지를 저장한다', async ({ response }) => {
    mockFetch(response);

    const { result } = await renderBackgroundHook();

    await waitFor(() => expect(result.current.background?.source).toBe('picsum'));
    expect(result.current.background?.url).toMatch(/^https:\/\/picsum\.photos\/seed\//);
    expect(storedValue()).toEqual(result.current.background);
  });

  it('Picsum으로 저장된 뒤에는 Unsplash를 다시 시도하지 않는다', async () => {
    mockFetch(new Error('offline'));
    const first = await renderBackgroundHook();
    await waitFor(() => expect(first.result.current.background?.source).toBe('picsum'));

    vi.resetModules(); // 새로고침 흉내: 모듈 변수는 사라지고 localStorage만 남는다
    const fetchMock = mockFetch(Response.json(unsplashBackground));
    const second = await renderBackgroundHook();

    expect(second.result.current.background).toEqual(first.result.current.background);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('잘못된 저장값은 버리고 다시 받는다', async () => {
    window.localStorage.setItem(BACKGROUND_STORAGE_KEY, '{broken');
    const fetchMock = mockFetch(Response.json(unsplashBackground));

    const { result } = await renderBackgroundHook();

    await waitFor(() => expect(result.current.background).toEqual(unsplashBackground));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('localStorage를 못 쓰면 메모리에서 유지한다(다시 마운트해도 같은 이미지, 요청 1회)', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const fetchMock = mockFetch(Response.json(unsplashBackground));

    const first = await renderBackgroundHook();
    await waitFor(() => expect(first.result.current.background).toEqual(unsplashBackground));
    first.unmount();
    const second = await renderBackgroundHook();

    await waitFor(() => expect(second.result.current.background).toEqual(unsplashBackground));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('이미지가 깨졌다고 알리면 이번엔 null(바탕색), 저장값은 지워 다음 방문에 새로 받는다', async () => {
    window.localStorage.setItem(BACKGROUND_STORAGE_KEY, JSON.stringify(unsplashBackground));
    const fetchMock = mockFetch(Response.json(unsplashBackground));
    const { result } = await renderBackgroundHook();

    act(() => result.current.discardBrokenBackground());

    expect(result.current.background).toBeNull();
    expect(storedValue()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled(); // 같은 방문 중에는 다시 받지 않는다

    vi.resetModules(); // 다음 방문
    const next = await renderBackgroundHook();
    await waitFor(() => expect(next.result.current.background).toEqual(unsplashBackground));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('응답 전에 언마운트되면 상태를 갱신하지 않는다(오류 없음)', async () => {
    const errorSpy = vi.spyOn(console, 'error');
    mockFetch(Response.json(unsplashBackground));

    const { unmount } = await renderBackgroundHook();
    unmount();
    await waitFor(() => expect(storedValue()).toEqual(unsplashBackground));

    expect(errorSpy).not.toHaveBeenCalled();
  });
});
