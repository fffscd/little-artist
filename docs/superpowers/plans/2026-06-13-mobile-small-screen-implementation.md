# Mobile Small-Screen Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every Little Artist screen usable from `320×568` phone portrait through phone landscape while preserving the existing iPad experience.

**Architecture:** Keep the existing React component tree and add focused mobile breakpoints in `src/styles/global.css`. Extend Playwright with dedicated phone projects and layout assertions so horizontal overflow, canvas size, tool accessibility, and complete child flows remain covered.

**Tech Stack:** React 19, TypeScript, CSS media queries, Playwright, Vitest, Vite

---

### Task 1: Add failing phone layout coverage

**Files:**
- Modify: `playwright.config.ts`
- Create: `tests/e2e/mobile-layout.spec.ts`

- [ ] **Step 1: Add phone projects to Playwright**

Add three projects:

```ts
{
  name: 'mobile-small',
  testMatch: /(?:child-flow|mobile-layout)\.spec\.ts/,
  use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true },
},
{
  name: 'mobile-standard',
  testMatch: /mobile-layout\.spec\.ts/,
  use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
},
{
  name: 'mobile-landscape',
  testMatch: /mobile-layout\.spec\.ts/,
  use: { ...devices['Desktop Chrome'], viewport: { width: 568, height: 320 }, isMobile: true, hasTouch: true },
},
```

- [ ] **Step 2: Write layout assertions**

Create `tests/e2e/mobile-layout.spec.ts`:

```ts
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
  await expect(page.getByLabel('画笔颜色')).toBeVisible()
  await expect(page.getByLabel('画笔粗细')).toBeVisible()
  await expect(page.getByRole('button', { name: '长按清空画布' })).toBeVisible()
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
  await parentEntry.dispatchEvent('pointerup')
  await expect(page.getByRole('heading', { name: '家长区' })).toBeVisible()
  await expect(page.getByRole('button', { name: '切换语音提示' })).toBeVisible()
  await expect(page.getByRole('button', { name: '长按清除全部数据' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})
```

- [ ] **Step 3: Run the phone test and verify RED**

Run:

```bash
npx playwright test tests/e2e/mobile-layout.spec.ts --project=mobile-small
```

Expected: FAIL because the current lesson toolbar or completion actions make `scrollWidth` exceed `clientWidth` at `320px`.

- [ ] **Step 4: Commit test coverage**

```bash
git add playwright.config.ts tests/e2e/mobile-layout.spec.ts
git commit -m "test: cover phone-sized layouts"
```

### Task 2: Implement responsive phone layout

**Files:**
- Modify: `src/styles/global.css`

- [ ] **Step 1: Add mobile course layout rules**

Inside `@media (max-width: 620px)`, make the course page a scrollable single-column flow:

```css
.lessonScreen {
  height: auto;
  min-height: 100dvh;
  padding: 8px 10px max(12px, env(safe-area-inset-bottom));
  overflow: visible;
}
.lessonWorkspace {
  grid-template-columns: 1fr;
  grid-template-rows: auto auto;
  gap: 10px;
  padding: 6px 0;
}
.stepGuide {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr);
  grid-template-rows: auto 1fr auto;
  padding: 12px;
  text-align: left;
}
.canvasPanel { min-height: 430px; padding: 8px; border-radius: 20px; }
.drawingCanvas { min-height: 260px; }
```

- [ ] **Step 2: Reflow the toolbar without hiding controls**

Use grid tracks that fit within a `300px` content area:

```css
.drawingToolbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) repeat(3, 44px);
  gap: 5px;
}
.colorTools {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  width: 100%;
}
.widthTools {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.colorTools button, .widthTools button, .toolButton {
  width: 100%;
  min-width: 0;
  min-height: 44px;
}
```

- [ ] **Step 3: Make navigation and secondary screens fit phones**

Add these rules:

```css
.stepNavigation {
  position: sticky;
  bottom: 0;
  z-index: 5;
  padding: 8px 0 max(4px, env(safe-area-inset-bottom));
  background: linear-gradient(#fff7e800, var(--cream) 22%);
}
.stepNavigation button { flex: 1; min-width: 0; padding: 0 10px; }
.standardScreen { padding: 18px 12px 36px; }
.completionScreen { justify-content: flex-start; padding: 20px 12px; overflow: visible; }
.completionFrame { width: 100%; padding: 10px; border-width: 8px; }
.artworkDialog { inset: 10px; padding: 16px; }
```

At `360px` and below, stack completion actions and use one gallery column.

- [ ] **Step 4: Run phone tests and verify GREEN**

Run:

```bash
npx playwright test tests/e2e/mobile-layout.spec.ts --project=mobile-small --project=mobile-standard --project=mobile-landscape
```

Expected: all phone layout tests pass.

- [ ] **Step 5: Commit responsive styles**

```bash
git add src/styles/global.css
git commit -m "feat: support phone-sized screens"
```

### Task 3: Regression, visual verification, and deployment

**Files:**
- Modify only if verification exposes a focused defect.

- [ ] **Step 1: Run the full local verification**

```bash
GITHUB_ACTIONS=true npm run check
GITHUB_ACTIONS=true npm run test:e2e
```

Expected: unit, lint, build, iPad, phone, privacy, and offline checks pass; configured WebKit offline-emulation skips remain skips.

- [ ] **Step 2: Inspect representative layouts**

Open the production build at these viewports and inspect home, lesson, completion, gallery, and parent screens:

- `320×568`
- `390×844`
- `568×320`
- iPad portrait
- iPad landscape

Verify that no control is clipped, the canvas remains practical, and the iPad layout is unchanged.

- [ ] **Step 3: Push and wait for Pages deployment**

```bash
git push origin main
gh run watch --repo fffscd/little-artist --exit-status
```

Expected: the `Deploy GitHub Pages` workflow completes successfully.

- [ ] **Step 4: Verify the live phone experience**

Open `https://fffscd.github.io/little-artist/` at `320×568`, enter a lesson, draw, complete it, and confirm the saved work appears in the gallery. Confirm `document.documentElement.scrollWidth <= document.documentElement.clientWidth` on each screen.
