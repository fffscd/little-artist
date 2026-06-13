import { expect, test } from '@playwright/test'

test('安装资源缓存后可以离线重开', async ({ browserName, context, page }) => {
  test.skip(browserName !== 'chromium', 'WebKit 离线仿真无法稳定重载 service worker 页面')
  await page.goto('./')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.reload()
  expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await context.setOffline(true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.getByText('小小画家')).toBeVisible()
  await expect(page.getByRole('button', { name: '开始小太阳' })).toBeVisible()
})

test('完成课程不会向站外发送儿童数据', async ({ page }) => {
  const externalRequests: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) externalRequests.push(request.url())
  })
  await page.goto('./')
  await page.getByRole('button', { name: '开始小太阳' }).click()
  for (let index = 0; index < 3; index += 1) await page.getByRole('button', { name: '下一步' }).click()
  await page.getByRole('button', { name: '完成作品' }).click()
  await expect(page.getByText('你完成了一幅新作品')).toBeVisible()
  expect(externalRequests).toEqual([])
})
