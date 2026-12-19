import { expect, test, type Page } from '@playwright/test'
import { expectNoA11yViolations } from './support/a11y'
import { mockBackground } from './support/mockApi'

// 데이터 연도: 1173, 1406, 1555, 1632, 1882, 1930, 1935, 1959
const placesSection = (page: Page) =>
  page.getByRole('region', { name: 'Duis tincidunt ut ligula vitae mollis.' })
const startHandle = (page: Page) => page.getByRole('slider', { name: 'Start year' })
const endHandle = (page: Page) => page.getByRole('slider', { name: 'End year' })
const cardTitles = (page: Page) => placesSection(page).getByRole('heading', { level: 3 })

const pressTimes = async (page: Page, key: string, times: number) => {
  for (let i = 0; i < times; i += 1) await page.keyboard.press(key)
}

// 마우스 좌표는 화면 기준이라 슬라이더를 화면 안으로 스크롤한 뒤 두 핸들 중심을 잰다.
const handleCenters = async (page: Page) => {
  await startHandle(page).scrollIntoViewIfNeeded()
  const start = await startHandle(page).boundingBox()
  const end = await endHandle(page).boundingBox()
  if (!start || !end) throw new Error('핸들 위치를 찾지 못했다')
  return {
    y: start.y + start.height / 2,
    startX: start.x + start.width / 2,
    endX: end.x + end.width / 2,
  }
}

test.beforeEach(async ({ page }) => {
  await mockBackground(page)
  await page.goto('/')
  await expect(cardTitles(page)).toHaveCount(8)
})

test('연도 슬라이더를 키보드만으로 조작해 범위 안의 카드만 남긴다', async ({ page }) => {
  // 대륙 필터(라디오 그룹) 다음 Tab → 시작 핸들
  await placesSection(page).getByRole('radio', { name: 'All' }).focus()
  await page.keyboard.press('Tab')
  await expect(startHandle(page)).toBeFocused()

  await pressTimes(page, 'PageUp', 5) // 1000 → 1500
  await expect(startHandle(page)).toHaveAttribute('aria-valuenow', '1500')
  await expect(startHandle(page)).toHaveText('1500')
  await expect(cardTitles(page)).toHaveCount(6)
  await expect(placesSection(page).getByText('6 places found')).toBeAttached()

  // 끝 핸들 Home → 시작 핸들 위치(1500)까지만 → 1500~1500 은 결과 없음
  await page.keyboard.press('Tab')
  await expect(endHandle(page)).toBeFocused()
  await page.keyboard.press('Home')
  await expect(endHandle(page)).toHaveAttribute('aria-valuenow', '1500')
  await expect(placesSection(page).getByText('No places match your filters.')).toBeVisible()

  // 방향키로 1555까지 넓히면 성 바실리 대성당 1개
  await pressTimes(page, 'ArrowRight', 55)
  await expect(cardTitles(page)).toHaveText(["Russia, Saint Basil's Cathedral"])
})

test('범위를 좁혀 결과가 없으면 안내를 보여주고(접근성 위반 없음), 초기화하면 처음으로 돌아간다', async ({
  page,
}) => {
  await endHandle(page).focus()
  await pressTimes(page, 'PageDown', 9) // 2000 → 1100, 가장 이른 장소는 1173
  await expect(endHandle(page)).toHaveAttribute('aria-valuenow', '1100')

  const section = placesSection(page)
  await expect(section.getByText('No places match your filters.')).toBeVisible()
  await expect(section.getByText('0 places found')).toBeAttached()
  await expectNoA11yViolations(page)

  await section.getByRole('button', { name: 'Reset filters' }).click()
  await expect(cardTitles(page)).toHaveCount(8)
  await expect(startHandle(page)).toHaveAttribute('aria-valuenow', '1000')
  await expect(endHandle(page)).toHaveAttribute('aria-valuenow', '2000')
  await expect(section.getByRole('heading', { level: 2 })).toBeFocused()
})

test('핸들을 드래그하면 값이 바로 바뀌고, 다른 핸들을 넘어가지 않는다', async ({ page }) => {
  const { y, startX, endX } = await handleCenters(page)

  // 시작 핸들을 트랙 가운데로(양 끝 핸들 중심 = 1000·2000이라 가운데 = 1500). 버튼을 떼기 전에 필터가 바로 적용된다
  await page.mouse.move(startX, y)
  await page.mouse.down()
  await page.mouse.move((startX + endX) / 2, y, { steps: 5 })
  await expect(startHandle(page)).toHaveAttribute('aria-valuenow', '1500')
  await expect(cardTitles(page)).toHaveCount(6)

  // 끝 핸들을 지나 더 끌어도 2000(끝 핸들 값)에서 멈춘다
  await page.mouse.move(endX + 100, y, { steps: 5 })
  await page.mouse.up()
  await expect(startHandle(page)).toHaveAttribute('aria-valuenow', '2000')
  await expect(endHandle(page)).toHaveAttribute('aria-valuenow', '2000')
  await expect(startHandle(page)).toBeFocused()

  // 겹친 핸들을 잡고 왼쪽으로 끌면 시작 핸들이 움직인다(끝 핸들은 2000에 그대로)
  await page.mouse.move(endX, y)
  await page.mouse.down()
  await page.mouse.move(startX, y, { steps: 5 })
  await page.mouse.up()
  await expect(startHandle(page)).toHaveAttribute('aria-valuenow', '1000')
  await expect(endHandle(page)).toHaveAttribute('aria-valuenow', '2000')
})

test('트랙을 누르면 가까운 핸들이 그 자리로 온다', async ({ page }) => {
  const { y, startX, endX } = await handleCenters(page)

  // 트랙 3/4 지점 → 끝 핸들이 더 가까움 → 1750
  await page.mouse.click(startX + (endX - startX) * 0.75, y)
  await expect(endHandle(page)).toHaveAttribute('aria-valuenow', '1750')
  await expect(startHandle(page)).toHaveAttribute('aria-valuenow', '1000')
  await expect(endHandle(page)).toBeFocused()
})

test('슬라이더를 조작한 상태(포커스 포함)에서도 WCAG 2.1 AA 위반이 없다', async ({ page }) => {
  await startHandle(page).focus()
  await pressTimes(page, 'PageUp', 3)
  await expect(cardTitles(page)).toHaveCount(7)
  await expectNoA11yViolations(page)
})
