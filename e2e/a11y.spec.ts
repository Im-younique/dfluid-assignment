import { test } from '@playwright/test';
import { expectNoA11yViolations } from './support/a11y';
import { mockBackground } from './support/mockApi';

// 첫 화면만 여기서 검사한다. 화면 상태별 검사는 각 흐름 테스트 안에 있다:
// 폼 오류·성공 토스트(newsletter), 대륙 선택(places), 결과 없음·범위 좁힘(year-range), 배경 실패(background).
test('첫 화면에 WCAG 2.1 AA 위반이 없다', async ({ page }) => {
  await mockBackground(page);
  await page.goto('/');
  await expectNoA11yViolations(page);
});
