import { expect, test } from '@playwright/test';
import { mockBackground } from './support/mockApi';

test('페이지가 콘솔 오류 없이 열린다', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  // Vite 개발 서버에는 /api가 없어 404 콘솔 오류가 나므로 가짜 응답을 준다
  await mockBackground(page);

  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});
