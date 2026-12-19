import { expect, test, type Page } from '@playwright/test'
import { expectNoA11yViolations } from './support/a11y'
import { mockBackground } from './support/mockApi'

// 장소 연도: 1173, 1406, 1555, 1632, 1882, 1930, 1935, 1959
// 기본 구간: 1000~1300(1개) / 1300~1700(3개) / 1700~2000(4개), 처음엔 모두 선택
const placesSection = (page: Page) =>
  page.getByRole('region', { name: 'Duis tincidunt ut ligula vitae mollis.' })
const cards = (page: Page) => placesSection(page).getByRole('heading', { level: 3 })
const boundary = (page: Page, nth: number) =>
  placesSection(page).getByRole('slider', { name: `Year boundary ${nth}` })
const era = (page: Page, name: string) =>
  placesSection(page).getByRole('button', { name: `Years ${name}` })

// 핸들 중심의 화면 좌표: input 양 끝에서 핸들 반지름(높이의 절반)만큼 안쪽 구간에 연도 비율로 놓인다.
const handleCenter = async (page: Page, year: number) => {
  const box = await boundary(page, 1).boundingBox()
  if (!box) throw new Error('슬라이더가 화면에 없다')
  const radius = box.height / 2
  return {
    x: box.x + radius + ((year - 1000) / 1000) * (box.width - box.height),
    y: box.y + radius,
  }
}

test.beforeEach(async ({ page }) => {
  await mockBackground(page)
  await page.goto('/')
  await expect(cards(page)).toHaveCount(8)
})

test('구간 버튼과 경계 핸들을 키보드만으로 조작해 카드를 거른다', async ({ page }) => {
  // 첫 구간(1000~1300) 선택 해제 → 피사(1173)가 빠진다
  await era(page, '1000 to 1300').focus()
  await page.keyboard.press('Space')
  await expect(era(page, '1000 to 1300')).toHaveAttribute('aria-pressed', 'false')
  await expect(cards(page)).toHaveCount(7)
  await expect(placesSection(page).getByText('7 places found')).toBeAttached()

  // 두 번째 핸들: Home → 첫 핸들(1000)에서 100년 떨어진 1100에서 멈춤. 1100~1700이 선택 구간이라 피사가 돌아온다
  await boundary(page, 2).focus()
  await page.keyboard.press('Home')
  await expect(boundary(page, 2)).toHaveValue('1100')
  await expect(cards(page)).toHaveCount(8)
  await expect(era(page, '1100 to 1700')).toBeVisible()

  // End → 세 번째 핸들(1700) 100년 앞 1600에서 멈춤. 1600~1700(1632) + 1700~2000(4개)
  await page.keyboard.press('End')
  await expect(boundary(page, 2)).toHaveValue('1600')
  await expect(cards(page)).toHaveCount(5)

  // 방향키는 1년씩
  await page.keyboard.press('ArrowLeft')
  await expect(boundary(page, 2)).toHaveValue('1599')
})

test('모든 구간을 해제하면 결과 없음 안내를 보여주고, 초기화하면 구간·핸들이 처음으로 돌아온다', async ({
  page,
}) => {
  await boundary(page, 2).focus()
  await page.keyboard.press('PageUp') // 1300 → 1400
  await expect(boundary(page, 2)).toHaveValue('1400')

  await era(page, '1000 to 1400').click()
  await era(page, '1400 to 1700').click()
  await era(page, '1700 to 2000').click()

  await expect(placesSection(page).getByText('No places match your filters.')).toBeVisible()
  await expect(placesSection(page).getByText('0 places found')).toBeAttached()
  await expectNoA11yViolations(page)

  await placesSection(page).getByRole('button', { name: 'Reset filters' }).click()
  await expect(cards(page)).toHaveCount(8)
  await expect(boundary(page, 2)).toHaveValue('1300')
  for (const name of ['1000 to 1300', '1300 to 1700', '1700 to 2000']) {
    await expect(era(page, name)).toHaveAttribute('aria-pressed', 'true')
  }
})

test('핸들은 마우스로 끌고, 구간은 트랙을 눌러 켜고 끈다', async ({ page }) => {
  // 마우스 좌표는 화면 기준이라 슬라이더를 먼저 화면 안으로
  await boundary(page, 1).scrollIntoViewIfNeeded()

  // 세 번째 핸들(1700)을 1500 쪽으로 — 다른 핸들 input이 위에 겹쳐 있어도 잡힌다
  const from = await handleCenter(page, 1700)
  const to = await handleCenter(page, 1500)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 5 })
  await page.mouse.up()
  await expect(boundary(page, 3)).toHaveValue('1500')
  await expect(boundary(page, 2)).toHaveValue('1300')

  // 마지막 구간(1500~2000) 트랙 가운데를 눌러 해제 → 1555·1632 + 1700년 이후 4개가 빠진다
  const middle = await handleCenter(page, 1750)
  await page.mouse.click(middle.x, middle.y)
  await expect(era(page, '1500 to 2000')).toHaveAttribute('aria-pressed', 'false')
  await expect(cards(page)).toHaveCount(2)
})

test('처음 화면과 시안 상태(첫 구간만 선택)에서 WCAG 2.1 AA 위반이 없다', async ({ page }) => {
  await expectNoA11yViolations(page)
  await era(page, '1300 to 1700').click()
  await era(page, '1700 to 2000').click()
  await expect(cards(page)).toHaveCount(1)
  await expectNoA11yViolations(page)
})
