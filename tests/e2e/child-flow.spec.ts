import { expect, test } from '@playwright/test'

test('孩子完成课程并在作品集找到作品', async ({ page }) => {
  await page.goto('./')
  const onboardingButton = page.getByRole('button', { name: '我会啦' })
  if (await onboardingButton.isVisible()) await onboardingButton.click()
  await page.getByRole('button', { name: '开始小太阳' }).click()

  const canvas = page.getByLabel('画画区域')
  const box = await canvas.boundingBox()
  if (!box) throw new Error('画布不可见')
  const start = { x: box.x + box.width * 0.35, y: box.y + box.height * 0.4 }
  const end = { x: box.x + box.width * 0.55, y: box.y + box.height * 0.55 }
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(end.x, end.y, { steps: 5 })
  await page.mouse.up()

  for (let index = 0; index < 3; index += 1) await page.getByRole('button', { name: '下一步' }).click()
  await page.getByRole('button', { name: '完成作品' }).click()
  await expect(page.getByText('你完成了一幅新作品')).toBeVisible()
  await page.getByRole('button', { name: '回到首页' }).click()
  await page.getByRole('button', { name: '我的作品' }).click()
  await expect(page.getByRole('img', { name: '小太阳作品' })).toBeVisible()
})

test('课程画布不会触发页面滚动', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: '开始红苹果' }).click()
  await expect(page.getByLabel('画画区域')).toHaveCSS('touch-action', 'none')
})
