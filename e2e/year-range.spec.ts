import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations } from './support/a11y';
import { mockBackground } from './support/mockApi';

// 장소 연도: 1173, 1406, 1555, 1632, 1882, 1930, 1935, 1959
const placesSection = (page: Page) =>
  page.getByRole('region', { name: 'Duis tincidunt ut ligula vitae mollis.' });
const cards = (page: Page) => placesSection(page).getByRole('heading', { level: 3 });
const startYear = (page: Page) => placesSection(page).getByRole('slider', { name: 'Start year' });
const endYear = (page: Page) => placesSection(page).getByRole('slider', { name: 'End year' });

test.beforeEach(async ({ page }) => {
  await mockBackground(page);
  await page.goto('/');
  await expect(cards(page)).toHaveCount(8);
});

test('연도 슬라이더를 키보드만으로 조작해 카드를 거른다', async ({ page }) => {
  await startYear(page).focus();
  // PageUp은 범위의 10%(100년)씩 → 1200: 피사(1173)가 빠진다
  await page.keyboard.press('PageUp');
  await page.keyboard.press('PageUp');
  await page.keyboard.press('ArrowRight');
  await expect(startYear(page)).toHaveValue('1201');
  await expect(cards(page)).toHaveCount(7);
  await expect(
    placesSection(page).getByText('7 places found in all continents, 1201 to 2000'),
  ).toBeAttached();

  // End: 끝까지 가려 해도 끝 핸들(2000)을 넘지 못한다 → 2000~2000, 결과 없음
  await page.keyboard.press('End');
  await expect(startYear(page)).toHaveValue('2000');
  await expect(cards(page)).toHaveCount(0);

  // 끝 핸들도 시작 핸들을 넘지 못한다
  await endYear(page).focus();
  await page.keyboard.press('Home');
  await expect(endYear(page)).toHaveValue('2000');
});

test('범위를 좁혀 결과가 없으면 안내를 보여주고, 초기화하면 모든 카드와 핸들이 돌아온다', async ({
  page,
}) => {
  // 끝 핸들: Home → 시작(1000)에서 멈춤, PageUp → 1100. 1000~1100에는 장소가 없다.
  await endYear(page).focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('PageUp');
  await expect(endYear(page)).toHaveValue('1100');

  await expect(placesSection(page).getByText('No places match your filters.')).toBeVisible();
  await expect(
    placesSection(page).getByText('0 places found in all continents, 1000 to 1100'),
  ).toBeAttached();
  await expectNoA11yViolations(page);

  await placesSection(page).getByRole('button', { name: 'Reset filters' }).click();
  await expect(cards(page)).toHaveCount(8);
  await expect(startYear(page)).toHaveValue('1000');
  await expect(endYear(page)).toHaveValue('2000');
});

test('두 핸들 모두 마우스로 끌 수 있다', async ({ page }) => {
  // 마우스 좌표는 화면 기준이라 슬라이더를 먼저 화면 안으로
  await startYear(page).scrollIntoViewIfNeeded();
  const box = await startYear(page).boundingBox();
  if (!box) throw new Error('슬라이더가 화면에 없다');
  const centerY = box.y + box.height / 2;
  const handleRadius = box.height / 2;

  await page.mouse.move(box.x + handleRadius, centerY);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, centerY, { steps: 5 });
  await page.mouse.up();
  await expect(startYear(page)).toHaveValue('1500');

  // 시작 핸들 input이 위에 겹쳐 있어도 끝 핸들이 잡히는지
  await page.mouse.move(box.x + box.width - handleRadius, centerY);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, centerY, { steps: 5 });
  await page.mouse.up();
  await expect(endYear(page)).not.toHaveValue('2000');
  await expect(startYear(page)).toHaveValue('1500');
});

test('연도 슬라이더가 있는 화면과 범위를 좁힌 화면에서 WCAG 2.1 AA 위반이 없다', async ({
  page,
}) => {
  await expectNoA11yViolations(page);
  await startYear(page).focus();
  await page.keyboard.press('PageUp');
  await page.keyboard.press('PageUp');
  await page.keyboard.press('PageUp');
  await expect(cards(page)).toHaveCount(7);
  await expectNoA11yViolations(page);
});
