import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations } from './support/a11y';
import { mockBackground } from './support/mockApi';

const placesSection = (page: Page) =>
  page.getByRole('region', { name: 'Duis tincidunt ut ligula vitae mollis.' });

test('대륙 필터를 키보드만으로 조작해 Oceania 카드 1개만 남긴다', async ({ page }) => {
  await mockBackground(page);
  await page.goto('/');
  const section = placesSection(page);
  await expect(section.getByRole('heading', { level: 3 })).toHaveCount(8);

  // 선택된 All에 포커스 → 왼쪽 방향키는 처음에서 끝(Oceania)으로 순환하며 선택
  await section.getByRole('radio', { name: 'All' }).focus();
  await page.keyboard.press('ArrowLeft');

  const oceania = section.getByRole('radio', { name: 'Oceania' });
  await expect(oceania).toBeChecked();
  await expect(oceania).toBeFocused();
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'Australia, Sydney Opera House',
  ]);
  await expect(section.getByText('1 place found in Oceania, 1000 to 2000')).toBeAttached();

  // 오른쪽 방향키는 끝에서 처음(All)으로 순환
  await page.keyboard.press('ArrowRight');
  await expect(section.getByRole('radio', { name: 'All' })).toBeChecked();
  await expect(section.getByRole('heading', { level: 3 })).toHaveCount(8);
});

test('대륙을 고른 상태에서도 WCAG 2.1 AA 위반이 없다', async ({ page }) => {
  await mockBackground(page);
  await page.goto('/');
  await placesSection(page).getByText('Europe').click();
  await expect(placesSection(page).getByRole('heading', { level: 3 })).toHaveCount(3);
  await expectNoA11yViolations(page);
});

// 결과 없음 화면은 대륙만으로는 만들 수 없어(대륙마다 장소가 1개 이상) 연도 슬라이더로 만든다 → e2e/year-range.spec.ts.
