import type { Page } from '@playwright/test';

/** 이미지 주소는 키가 필요 없는 Picsum(seed 고정)이라 Unsplash 한도를 쓰지 않는다. */
export const FAKE_BACKGROUND = {
  source: 'picsum',
  url: 'https://picsum.photos/seed/e2e/1920/1080',
  alt: 'Random photo from Lorem Picsum',
  authorName: 'Lorem Picsum',
  authorUrl: 'https://picsum.photos/',
};

/**
 * 페이지를 열면 섹션 2가 항상 /api/background를 부르므로 모든 E2E가 페이지를 열기 전에 호출한다.
 * 실제 API를 부르지 않는 이유: Vite 개발 서버에는 /api가 없고, Unsplash 시간당 50회 한도를 쓰지 않으며,
 * 성공·실패를 매번 같은 결과로 재현하려고. Picsum 이미지도 로컬 파일로 돌려 외부 네트워크를 타지 않게 한다.
 * Google Fonts는 빈 CSS로 — 네트워크가 느리면 페이지 로드가 늦어진다. 막으면(abort) 콘솔 오류가 나서 빈 응답으로.
 */
export const mockBackground = async (
  page: Page,
  response: { status: number; body?: unknown } = { status: 200, body: FAKE_BACKGROUND },
) => {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ body: '', contentType: 'text/css' }),
  );
  await page.route('https://picsum.photos/**', (route) =>
    route.fulfill({ path: 'public/images/card-pisa.webp', contentType: 'image/webp' }),
  );
  await mockApi(page, 'background', response);
};

export const mockApi = async (
  page: Page,
  path: string,
  response: { status: number; body?: unknown },
) => {
  await page.route(`**/api/${path}`, (route) =>
    route.fulfill({
      status: response.status,
      contentType: 'application/json',
      body: JSON.stringify(response.body ?? {}),
    }),
  );
};
