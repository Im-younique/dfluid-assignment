import type { Page } from '@playwright/test'

/**
 * E2E에서는 서버리스 API(/api/*)를 실제로 부르지 않고 가짜 응답을 준다.
 * - Unsplash 시간당 50회 한도를 테스트가 쓰지 않게
 * - 성공·실패·한도 초과를 매번 같은 결과로 재현하게
 * Vite 개발 서버에는 /api가 없으므로, API를 쓰는 화면의 E2E는 반드시 이 함수로 응답을 정해 둔다.
 */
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
  )
}
