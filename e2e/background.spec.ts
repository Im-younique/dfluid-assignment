import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { expectNoA11yViolations } from './support/a11y'
import { FAKE_BACKGROUND, mockBackground } from './support/mockApi'

// R2: 같은 브라우저에서는 새로고침해도 같은 배경 — 저장 후에는 API를 다시 부르지 않는다.
const backgroundImage = (page: Page) =>
  page
    .getByRole('region', { name: 'Sed ut perspiciatis unde omnis' })
    .locator('img[alt=""]')
    .first()

test('받은 배경을 저장하고, 새로고침해도 API를 다시 부르지 않고 같은 사진을 보여준다', async ({
  page,
}) => {
  let apiCalls = 0
  page.on('request', (request) => {
    if (request.url().endsWith('/api/background')) apiCalls += 1
  })
  await mockBackground(page)

  await page.goto('/')
  await expect(backgroundImage(page)).toHaveAttribute('src', FAKE_BACKGROUND.url)
  await expect(page.getByRole('link', { name: 'Lorem Picsum' })).toBeVisible()

  await page.reload()
  await expect(backgroundImage(page)).toHaveAttribute('src', FAKE_BACKGROUND.url)
  expect(apiCalls).toBe(1)
  await expectNoA11yViolations(page)
})

test('API가 실패하면(한도 초과 등) Picsum 대체 이미지를 쓰고, 그것도 고정한다', async ({
  page,
}) => {
  await mockBackground(page, { status: 502, body: { error: 'background_unavailable' } })

  await page.goto('/')
  const image = backgroundImage(page)
  await expect(image).toHaveAttribute('src', /^https:\/\/picsum\.photos\/seed\//)
  const fallbackUrl = await image.getAttribute('src')

  await page.reload()
  await expect(backgroundImage(page)).toHaveAttribute('src', fallbackUrl ?? '')
  await expectNoA11yViolations(page)
})
