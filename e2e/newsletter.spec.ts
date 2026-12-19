import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './support/a11y';
import { mockBackground } from './support/mockApi';

// R3: 실제 브라우저에서 Enter 제출·오류·성공 흐름과 각 상태의 접근성(axe)을 확인한다. 실제 발송은 없다.
test.describe('뉴스레터 폼', () => {
  test.beforeEach(async ({ page }) => {
    await mockBackground(page);
    await page.goto('/');
  });

  test('잘못된 이메일을 Enter로 제출하면 오류를 보인다', async ({ page }) => {
    const input = page.getByLabel('Subscribe to our newsletter');
    await input.fill('emaildomaincom');
    await input.press('Enter');

    await expect(page.getByRole('alert')).toHaveText('Please enter a valid email!');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('button', { name: 'Subscribe' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expectNoA11yViolations(page);
  });

  test('올바른 이메일을 제출하면 [Demo] 성공 토스트를 보이고 입력을 비우며, 닫기로 닫힌다', async ({
    page,
  }) => {
    const input = page.getByLabel('Subscribe to our newsletter');
    await input.fill('user@example.com');
    await page.getByRole('button', { name: 'Subscribe' }).click();

    const toast = page.getByRole('region', { name: 'Notifications' });
    await expect(toast).toContainText('[Demo] Thanks for subscribing!');
    await expect(toast).toContainText('Please check user@example.com to confirm');
    await expect(input).toHaveValue('');
    await expectNoA11yViolations(page);

    await page.getByRole('button', { name: 'Dismiss notification' }).click();
    await expect(toast).toBeEmpty();
  });
});
