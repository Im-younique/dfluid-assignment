import { test } from '@playwright/test';
import { expectNoA11yViolations } from './support/a11y';
import { mockBackground } from './support/mockApi';

// 화면 상태(결과 없음, 폼 오류 등)가 생기면 그 상태에서도 같은 검사를 추가한다.
test('첫 화면에 WCAG 2.1 AA 위반이 없다', async ({ page }) => {
  await mockBackground(page);
  await page.goto('/');
  await expectNoA11yViolations(page);
});
