import type { Page } from '@playwright/test';

/**
 * /api/background 가짜 성공 응답. 서버 응답 모양(src/lib/background.ts StoredBackground)과 같다.
 * 이미지 주소는 키가 필요 없는 Picsum(seed 고정)이라 Unsplash 한도를 쓰지 않는다.
 */
export const FAKE_BACKGROUND = {
  source: 'picsum',
  url: 'https://picsum.photos/seed/e2e/1920/1080',
  alt: 'Random photo from Lorem Picsum',
  authorName: 'Lorem Picsum',
  authorUrl: 'https://picsum.photos/',
};

/**
 * E2E에서는 서버리스 API(/api/*)를 실제로 부르지 않고 가짜 응답을 준다.
 * - Unsplash 시간당 50회 한도를 테스트가 쓰지 않게
 * - 성공·실패·한도 초과를 매번 같은 결과로 재현하게
 * Vite 개발 서버에는 /api가 없으므로, API를 쓰는 화면의 E2E는 반드시 이 함수로 응답을 정해 둔다.
 */
/**
 * 배경 API와 배경 이미지 요청을 모두 가짜로. 페이지를 열면 섹션 2가 항상 /api/background를 부르므로
 * 모든 E2E가 페이지를 열기 전에 호출한다. Picsum 이미지 요청도 로컬 파일로 돌려 외부 네트워크를 타지 않게 한다.
 */
export const mockBackground = async (
  page: Page,
  response: { status: number; body?: unknown } = { status: 200, body: FAKE_BACKGROUND },
) => {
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
