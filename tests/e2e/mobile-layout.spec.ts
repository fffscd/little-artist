import { expect, test, type Page } from '@playwright/test'

async function dismissOnboarding(page: Page) {
  const button = page.getByRole('button', { name: '我会啦' })
  if (await button.isVisible()) await button.click()
}

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }))
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth)
}

async function expectControlsInsideViewport(page: Page) {
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth)
  const controls = page.getByLabel('画笔工具').getByRole('button')
  for (let index = 0; index < await controls.count(); index += 1) {
    const box = await controls.nth(index).boundingBox()
    expect(box, `第 ${index + 1} 个画笔工具不可见`).not.toBeNull()
    expect(box!.x, `第 ${index + 1} 个画笔工具超出左边界`).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width, `第 ${index + 1} 个画笔工具超出右边界`).toBeLessThanOrEqual(viewportWidth)
  }
}

async function expectNavigationAfterToolbar(page: Page) {
  const toolbarBox = await page.getByLabel('画笔工具').boundingBox()
  const navigationBox = await page.getByRole('navigation', { name: '课程步骤' }).boundingBox()
  expect(toolbarBox).not.toBeNull()
  expect(navigationBox).not.toBeNull()
  expect(navigationBox!.y).toBeGreaterThanOrEqual(toolbarBox!.y + toolbarBox!.height)
}

async function openSunLesson(page: Page) {
  await page.goto('./')
  await dismissOnboarding(page)
  await page.getByRole('button', { name: '开始小太阳' }).click()
}

async function addStroke(page: Page) {
  const canvas = page.getByLabel('画画区域')
  await canvas.scrollIntoViewIfNeeded()
  const box = await canvas.boundingBox()
  if (!box) throw new Error('画布不可见')
  await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.4)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.55, { steps: 5 })
  await page.mouse.up()
}

test('手机首页和课程工具没有横向溢出', async ({ page }) => {
  await page.goto('./')
  await dismissOnboarding(page)
  await expectNoHorizontalOverflow(page)

  await page.getByRole('button', { name: '开始小太阳' }).click()
  await expectNoHorizontalOverflow(page)
  await expect(page.getByLabel('画笔颜色', { exact: true })).toBeVisible()
  await expect(page.getByLabel('画笔粗细', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '长按清空画布' })).toBeVisible()
  await expectControlsInsideViewport(page)
  await expectNavigationAfterToolbar(page)

  const canvasBox = await page.getByLabel('画画区域').boundingBox()
  expect(canvasBox?.height).toBeGreaterThanOrEqual(260)
})

test('手机完成页和作品集保持在视口宽度内', async ({ page }) => {
  await openSunLesson(page)
  await addStroke(page)
  for (let index = 0; index < 3; index += 1) {
    await page.getByRole('button', { name: '下一步' }).click()
  }
  await page.getByRole('button', { name: '完成作品' }).click()

  await expect(page.getByRole('button', { name: '回到首页' })).toBeVisible()
  await expect(page.getByRole('button', { name: '再画一次' })).toBeVisible()
  await expectNoHorizontalOverflow(page)

  await page.getByRole('button', { name: '回到首页' }).click()
  await page.getByRole('button', { name: '我的作品' }).click()
  await expect(page.getByRole('img', { name: '小太阳作品' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})

test('手机家长区可以完整操作', async ({ page }) => {
  await page.goto('./')
  await dismissOnboarding(page)
  const parentEntry = page.getByRole('button', { name: '长按进入家长区' })
  await parentEntry.dispatchEvent('pointerdown')
  await page.waitForTimeout(3100)

  await expect(page.getByRole('heading', { name: '家长区' })).toBeVisible()
  await expect(page.getByRole('button', { name: '切换语音提示' })).toBeVisible()
  await expect(page.getByRole('button', { name: '长按清除全部数据' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})
