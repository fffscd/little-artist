# 小小画家首版实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一款适合 5 岁儿童独立使用、包含 12 节分步课程、支持离线绘画和本地作品保存的平板 PWA。

**Architecture:** 使用 React 状态机组织五个页面，不引入路由和后端。课程内容、绘画领域逻辑、IndexedDB 持久化与页面组件保持独立；Canvas 只负责输入和渲染，所有笔迹使用归一化坐标保存。

**Tech Stack:** React、TypeScript、Vite、Canvas 2D、IndexedDB、vite-plugin-pwa、Vitest、React Testing Library、Playwright

---

## 文件结构

```text
src/
  app/App.tsx                 页面状态和导航
  app/app-state.ts            页面状态类型与状态转换
  content/lesson-types.ts     课程类型
  content/lessons.ts          12 节课程目录
  content/lessons/*.ts        单节课程步骤与 SVG 路径
  drawing/drawing-types.ts    点和笔迹类型
  drawing/drawing-model.ts    笔迹增删、归一化坐标
  drawing/render-canvas.ts    Canvas 绘制
  drawing/DrawingCanvas.tsx   Pointer Events 输入组件
  features/home/HomeScreen.tsx
  features/lesson/LessonScreen.tsx
  features/lesson/StepGuide.tsx
  features/lesson/DrawingToolbar.tsx
  features/completion/CompletionScreen.tsx
  features/gallery/GalleryScreen.tsx
  features/parent/ParentScreen.tsx
  storage/database.ts         IndexedDB 初始化与升级
  storage/artwork-repository.ts
  storage/progress-repository.ts
  speech/speak.ts             中文语音朗读封装
  styles/theme.css
  styles/global.css
  test/setup.ts
tests/e2e/child-flow.spec.ts
tests/e2e/offline.spec.ts
public/logo.svg
pwa-assets.config.ts
```

## 任务 1：创建项目和质量门槛

**文件：**
- 创建：`package.json`
- 创建：`vite.config.ts`
- 创建：`vitest.config.ts`
- 创建：`playwright.config.ts`
- 创建：`src/main.tsx`
- 创建：`src/test/setup.ts`

- [ ] **步骤 1：用 React TypeScript 模板初始化项目**

```bash
SCAFFOLD_DIR="$(mktemp -d)" && npm create vite@latest "$SCAFFOLD_DIR/app" -- --template react-ts && cp -R "$SCAFFOLD_DIR/app/." .
npm install
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test vite-plugin-pwa
```

预期：生成可启动的 React TypeScript 项目，现有 `docs/` 不被覆盖。

- [ ] **步骤 2：增加验证脚本**

`package.json` 的脚本固定为：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "check": "npm run test && npm run build"
  }
}
```

- [ ] **步骤 3：配置组件测试和 WebKit 平板测试**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  webServer: { command: 'npm run dev -- --host 127.0.0.1', port: 5173 },
  projects: [
    { name: 'ipad-webkit', use: { ...devices['iPad (gen 7) landscape'] } },
    { name: 'ipad-webkit-portrait', use: { ...devices['iPad (gen 7)'] } },
  ],
})
```

- [ ] **步骤 4：运行初始验证**

运行：`npm run test && npm run build`

预期：测试命令正常退出，生产构建成功生成 `dist/`。

- [ ] **步骤 5：提交**

```bash
git add package.json package-lock.json vite.config.ts vitest.config.ts playwright.config.ts src index.html tsconfig*.json
git commit -m "chore: initialize little artist app"
```

## 任务 2：定义课程契约并录入 12 节课程

**文件：**
- 创建：`src/content/lesson-types.ts`
- 创建：`src/content/lessons.ts`
- 创建：`src/content/lessons/*.ts`
- 创建：`src/content/lessons.test.ts`

- [ ] **步骤 1：编写课程完整性测试**

```ts
import { describe, expect, it } from 'vitest'
import { lessons } from './lessons'

describe('lessons', () => {
  it('contains twelve ordered beginner lessons', () => {
    expect(lessons).toHaveLength(12)
    expect(lessons.map((lesson) => lesson.order)).toEqual(
      Array.from({ length: 12 }, (_, index) => index + 1),
    )
  })

  it('keeps every lesson short and readable', () => {
    for (const lesson of lessons) {
      expect(lesson.steps.length).toBeGreaterThanOrEqual(4)
      expect(lesson.steps.length).toBeLessThanOrEqual(6)
      for (const step of lesson.steps) {
        expect([...step.instruction].length).toBeLessThanOrEqual(12)
        expect(step.paths.length).toBeGreaterThan(0)
      }
    }
  })
})
```

- [ ] **步骤 2：运行测试并确认失败**

运行：`npm test -- src/content/lessons.test.ts`

预期：因课程模块不存在而失败。

- [ ] **步骤 3：定义课程类型**

```ts
export type LessonCategory = 'shape' | 'animal' | 'object'

export type LessonStep = {
  id: string
  instruction: string
  voiceText: string
  paths: string[]
}

export type Lesson = {
  id: string
  order: number
  title: string
  category: LessonCategory
  thumbnailPaths: string[]
  steps: LessonStep[]
}
```

- [ ] **步骤 4：录入课程**

每个课程文件导出一个 `Lesson`。路径统一使用 `viewBox="0 0 100 100"` 坐标，步骤只追加路径，不修改此前步骤的路径。`src/content/lessons.ts` 按下列固定顺序导出：

```ts
export const lessons = [
  sunLesson,
  appleLesson,
  flowerLesson,
  iceCreamLesson,
  fishLesson,
  chickLesson,
  catLesson,
  turtleLesson,
  carLesson,
  sailboatLesson,
  houseLesson,
  rocketLesson,
] satisfies Lesson[]
```

- [ ] **步骤 5：运行测试**

运行：`npm test -- src/content/lessons.test.ts`

预期：两项测试通过。

- [ ] **步骤 6：提交**

```bash
git add src/content
git commit -m "feat: add beginner drawing curriculum"
```

## 任务 3：实现应用状态和温暖绘本主题

**文件：**
- 创建：`src/app/app-state.ts`
- 创建：`src/app/app-state.test.ts`
- 创建：`src/styles/theme.css`
- 创建：`src/styles/global.css`
- 修改：`src/main.tsx`

- [ ] **步骤 1：编写页面状态转换测试**

```ts
import { describe, expect, it } from 'vitest'
import { navigate } from './app-state'

describe('navigate', () => {
  it('opens a lesson from home and returns home', () => {
    const lesson = navigate({ screen: 'home' }, { type: 'open-lesson', lessonId: 'sun' })
    expect(lesson).toEqual({ screen: 'lesson', lessonId: 'sun' })
    expect(navigate(lesson, { type: 'go-home' })).toEqual({ screen: 'home' })
  })
})
```

- [ ] **步骤 2：实现最小状态机**

```ts
export type AppState =
  | { screen: 'home' }
  | { screen: 'lesson'; lessonId: string }
  | { screen: 'completion'; artworkId: string }
  | { screen: 'gallery' }
  | { screen: 'parent' }

export type AppAction =
  | { type: 'open-lesson'; lessonId: string }
  | { type: 'complete'; artworkId: string }
  | { type: 'open-gallery' }
  | { type: 'open-parent' }
  | { type: 'go-home' }

export function navigate(_state: AppState, action: AppAction): AppState {
  if (action.type === 'open-lesson') return { screen: 'lesson', lessonId: action.lessonId }
  if (action.type === 'complete') return { screen: 'completion', artworkId: action.artworkId }
  if (action.type === 'open-gallery') return { screen: 'gallery' }
  if (action.type === 'open-parent') return { screen: 'parent' }
  return { screen: 'home' }
}
```

- [ ] **步骤 3：建立主题变量和儿童触控基线**

```css
:root {
  color: #5a3a28;
  background: #fff7e8;
  font-family: ui-rounded, "PingFang SC", system-ui, sans-serif;
  --cream: #fff7e8;
  --paper: #fffcf5;
  --terracotta: #e66b3d;
  --wheat: #f2c879;
  --sage: #7ea68a;
  --ink: #5a3a28;
  --touch-size: 56px;
}

* { box-sizing: border-box; }
html, body, #root { min-height: 100%; margin: 0; }
button { min-width: var(--touch-size); min-height: var(--touch-size); }
```

- [ ] **步骤 4：验证并提交**

运行：`npm run check`

预期：测试和构建通过。

```bash
git add src/app src/styles src/main.tsx
git commit -m "feat: add app navigation and storybook theme"
```

## 任务 4：实现首页课程选择

**文件：**
- 创建：`src/features/home/HomeScreen.tsx`
- 创建：`src/features/home/HomeScreen.test.tsx`

- [ ] **步骤 1：编写儿童主流程测试**

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, vi } from 'vitest'
import { HomeScreen } from './HomeScreen'

it('opens the selected lesson', async () => {
  const onOpenLesson = vi.fn()
  render(<HomeScreen completedLessonIds={[]} onOpenLesson={onOpenLesson} onOpenGallery={vi.fn()} onOpenParent={vi.fn()} />)
  await userEvent.click(screen.getByRole('button', { name: '开始小太阳' }))
  expect(onOpenLesson).toHaveBeenCalledWith('sun')
})
```

- [ ] **步骤 2：实现首页**

首页必须渲染：今日推荐、12 张课程卡、已完成星标、“我的作品”按钮，以及支持长按 3 秒的家长入口。课程卡按钮的可访问名称固定为 `开始${lesson.title}`。

- [ ] **步骤 3：验证首页的固定内容**

在同一测试文件中补充断言：页面存在 12 个课程按钮、一个“我的作品”按钮，课程按钮均不带 `disabled` 属性；完成课程的卡片显示“已完成”文本，未完成课程仍可选择。`showOnboarding=true` 时显示“选一幅画、跟着步骤画、保存作品”三张首次说明卡，点击“我会啦”调用 `onDismissOnboarding`。

- [ ] **步骤 4：验证并提交**

运行：`npm test -- src/features/home/HomeScreen.test.tsx && npm run build`

预期：首页测试和构建通过。

```bash
git add src/features/home
git commit -m "feat: add child-friendly lesson home"
```

## 任务 5：实现绘画领域模型

**文件：**
- 创建：`src/drawing/drawing-types.ts`
- 创建：`src/drawing/drawing-model.ts`
- 创建：`src/drawing/drawing-model.test.ts`
- 创建：`src/drawing/render-canvas.ts`

- [ ] **步骤 1：编写坐标和撤销测试**

```ts
import { describe, expect, it } from 'vitest'
import { addPoint, createStroke, toNormalizedPoint, undo } from './drawing-model'

it('normalizes pointer coordinates', () => {
  expect(toNormalizedPoint(100, 50, { left: 0, top: 0, width: 200, height: 100 }, 0.5))
    .toEqual({ x: 0.5, y: 0.5, pressure: 0.5 })
})

it('removes only the latest stroke', () => {
  const first = addPoint(createStroke('black', 8, 'brush'), { x: 0, y: 0, pressure: 1 })
  const second = addPoint(createStroke('red', 8, 'brush'), { x: 1, y: 1, pressure: 1 })
  expect(undo([first, second])).toEqual([first])
})
```

- [ ] **步骤 2：实现不可变笔迹操作**

```ts
export type Point = { x: number; y: number; pressure: number }
export type Stroke = {
  id: string
  color: string
  width: number
  tool: 'brush' | 'eraser'
  points: Point[]
}

export function createStroke(color: string, width: number, tool: Stroke['tool']): Stroke {
  return { id: crypto.randomUUID(), color, width, tool, points: [] }
}

export function addPoint(stroke: Stroke, point: Point): Stroke {
  return { ...stroke, points: [...stroke.points, point] }
}

export function undo(strokes: Stroke[]): Stroke[] {
  return strokes.slice(0, -1)
}
```

- [ ] **步骤 3：实现高分屏 Canvas 重绘**

`render-canvas.ts` 接收 `CanvasRenderingContext2D`、CSS 尺寸、`devicePixelRatio` 和全部笔迹。每次尺寸变化先设置实际像素宽高，再按归一化坐标重画。橡皮使用 `destination-out`，画笔使用圆形端点和连接点。

- [ ] **步骤 4：验证并提交**

运行：`npm test -- src/drawing/drawing-model.test.ts`

预期：坐标与撤销测试通过。

```bash
git add src/drawing
git commit -m "feat: add normalized drawing model"
```

## 任务 6：实现触控画布和工具栏

**文件：**
- 创建：`src/drawing/DrawingCanvas.tsx`
- 创建：`src/drawing/DrawingCanvas.test.tsx`
- 创建：`src/features/lesson/DrawingToolbar.tsx`

- [ ] **步骤 1：编写 Pointer Events 测试**

```tsx
import { fireEvent, render, screen } from '@testing-library/react'
import { it, vi } from 'vitest'
import { DrawingCanvas } from './DrawingCanvas'

it('commits one stroke after pointer up', () => {
  const onChange = vi.fn()
  render(<DrawingCanvas strokes={[]} color="#5a3a28" width={8} tool="brush" onChange={onChange} />)
  const canvas = screen.getByLabelText('画画区域')
  fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 10, clientY: 10, pressure: 0.5 })
  fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 20, clientY: 20, pressure: 0.5 })
  fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 20, clientY: 20, pressure: 0.5 })
  expect(onChange).toHaveBeenCalledTimes(1)
})
```

- [ ] **步骤 2：实现触控输入**

`DrawingCanvas` 使用 `setPointerCapture` 跟踪单个主指针，`pointercancel` 放弃未完成笔迹，`pointerup` 才提交笔迹。Canvas 样式必须包含：

```css
.drawingCanvas {
  width: 100%;
  height: 100%;
  touch-action: none;
  background: #fffcf5;
  border-radius: 24px;
}
```

- [ ] **步骤 3：实现精简工具栏**

固定颜色为深棕、陶土橙、麦穗黄、鼠尾草绿、湖蓝和紫色；粗细为 6、10、16。撤销只删除最后一笔。清空按钮需持续按住 2 秒才执行，并提供环形进度反馈。

- [ ] **步骤 4：验证并提交**

运行：`npm test -- src/drawing && npm run build`

预期：触控测试、领域测试和构建通过。

```bash
git add src/drawing src/features/lesson/DrawingToolbar.tsx
git commit -m "feat: add tablet drawing canvas"
```

## 任务 7：实现分步课程与语音提示

**文件：**
- 创建：`src/features/lesson/StepGuide.tsx`
- 创建：`src/features/lesson/LessonScreen.tsx`
- 创建：`src/features/lesson/LessonScreen.test.tsx`
- 创建：`src/speech/speak.ts`

- [ ] **步骤 1：编写步骤切换测试**

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, vi } from 'vitest'
import { lessons } from '../../content/lessons'
import { LessonScreen } from './LessonScreen'

it('moves through guide steps without clearing strokes', async () => {
  render(<LessonScreen lesson={lessons[0]} initialDraft={null} soundEnabled={false} onComplete={vi.fn()} onExit={vi.fn()} onDraftChange={vi.fn()} />)
  expect(screen.getByText('第 1 / 4 步')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: '下一步' }))
  expect(screen.getByText('第 2 / 4 步')).toBeInTheDocument()
  expect(screen.getByLabelText('画画区域')).toBeInTheDocument()
})
```

- [ ] **步骤 2：实现步骤示范**

`StepGuide` 使用 SVG 展示截至当前步骤的全部路径：旧路径使用深棕，当前步骤路径使用陶土橙。示范 SVG 和 Canvas 不重叠，孩子需要观察后在右侧画布作画。

- [ ] **步骤 3：封装语音朗读**

```ts
export function speak(text: string, enabled: boolean): void {
  if (!enabled || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'zh-CN'
  utterance.rate = 0.85
  window.speechSynthesis.speak(utterance)
}

export function isSpeechSupported(): boolean {
  return 'speechSynthesis' in window
}
```

- [ ] **步骤 4：实现响应式课程页**

横屏双栏、竖屏上下布局；步骤切换不改变笔迹。退出、完成和每次提交新笔迹时调用 `onDraftChange`。最后一步显示“完成作品”。`isSpeechSupported()` 返回 `false` 时不显示扬声器按钮，步骤图和文字保持可用。

- [ ] **步骤 5：验证并提交**

运行：`npm test -- src/features/lesson && npm run build`

预期：步骤切换、画布保留和构建通过。

```bash
git add src/features/lesson src/speech
git commit -m "feat: add guided drawing lessons"
```

## 任务 8：实现本地草稿、进度和作品存储

**文件：**
- 创建：`src/storage/database.ts`
- 创建：`src/storage/artwork-repository.ts`
- 创建：`src/storage/progress-repository.ts`
- 创建：`src/storage/storage.test.ts`

- [ ] **步骤 1：增加测试用 IndexedDB**

```bash
npm install -D fake-indexeddb
```

在 `src/test/setup.ts` 中加入：

```ts
import '@testing-library/jest-dom/vitest'
import 'fake-indexeddb/auto'
```

- [ ] **步骤 2：编写存取测试**

```ts
import { beforeEach, expect, it } from 'vitest'
import { clearAllData } from './database'
import { listArtworks, saveArtwork } from './artwork-repository'
import { getDraft, saveDraft } from './progress-repository'

beforeEach(clearAllData)

it('stores and reloads a lesson draft', async () => {
  const draft = { lessonId: 'sun', stepIndex: 1, strokes: [], updatedAt: '2026-06-13T00:00:00.000Z' }
  await saveDraft(draft)
  await expect(getDraft('sun')).resolves.toEqual(draft)
})

it('lists newest artwork first', async () => {
  const oldArtwork = { id: 'old', lessonId: 'sun', createdAt: '2026-06-12T00:00:00.000Z', strokes: [], preview: new Blob() }
  const newArtwork = { id: 'new', lessonId: 'apple', createdAt: '2026-06-13T00:00:00.000Z', strokes: [], preview: new Blob() }
  await saveArtwork(oldArtwork)
  await saveArtwork(newArtwork)
  await expect(listArtworks()).resolves.toEqual([newArtwork, oldArtwork])
})
```

- [ ] **步骤 3：建立单一数据库**

数据库名固定为 `little-artist`，版本为 `1`，对象仓库为 `drafts`、`artworks`、`progress` 和 `settings`。所有读写通过 repository 函数完成，React 组件不得直接调用 IndexedDB。

- [ ] **步骤 4：提供自动保存所需的仓储接口**

仓储层提供 `getDraft`、`saveDraft`、`deleteDraft`、`saveArtwork`、`listArtworks`、`deleteArtwork`、`getCompletedLessonIds`、`markLessonCompleted`、`getSettings`、`saveSettings` 和 `clearAllData`。设置结构固定为 `{ soundEnabled: boolean; onboardingSeen: boolean }`。应用层在任务 9 统一接线：每次 `pointerup`、步骤切换和退出课程时保存草稿；完成课程时生成 PNG Blob 缩略图、保存作品、写入完成进度并删除草稿。

- [ ] **步骤 5：验证并提交**

运行：`npm test -- src/storage && npm run build`

预期：草稿、作品顺序和构建通过。

```bash
git add package.json package-lock.json src/storage src/test/setup.ts
git commit -m "feat: persist drawings on device"
```

## 任务 9：实现完成页、作品集和家长区

**文件：**
- 创建：`src/features/completion/CompletionScreen.tsx`
- 创建：`src/features/gallery/GalleryScreen.tsx`
- 创建：`src/features/parent/ParentScreen.tsx`
- 创建：`src/features/parent/ParentScreen.test.tsx`
- 创建：`src/app/App.tsx`
- 修改：`src/main.tsx`
- 删除：`src/App.tsx`
- 删除：`src/App.css`
- 删除：`src/assets/react.svg`

- [ ] **步骤 1：编写家长清除确认测试**

```tsx
import { fireEvent, render, screen } from '@testing-library/react'
import { it, vi } from 'vitest'
import { ParentScreen } from './ParentScreen'

it('does not clear data from a short press', async () => {
  const onClearAll = vi.fn()
  render(<ParentScreen soundEnabled onSoundChange={vi.fn()} artworks={[]} onDeleteArtwork={vi.fn()} onClearAll={onClearAll} onBack={vi.fn()} />)
  const button = screen.getByRole('button', { name: '长按清除全部数据' })
  fireEvent.pointerDown(button)
  fireEvent.pointerUp(button)
  expect(onClearAll).not.toHaveBeenCalled()
})
```

- [ ] **步骤 2：实现完成页**

显示作品、轻量纸屑动画、固定鼓励语“你完成了一幅新作品”，提供“回到首页”和“再画一次”。动画遵守 `prefers-reduced-motion`。

- [ ] **步骤 3：实现作品集**

按时间倒序显示缩略图，点击后全屏查看。空状态显示“完成第一幅画后，作品会住在这里”。

- [ ] **步骤 4：实现家长区**

包含语音开关、单幅删除、长按 3 秒清除全部数据、隐私说明和 iPad 添加到主屏幕步骤。所有删除操作只在家长区出现。

- [ ] **步骤 5：连接完整应用流程**

`App.tsx` 使用 `app-state.ts` 的状态机渲染首页、课程、完成页、作品集和家长区。启动时读取设置、完成进度和作品；首次说明关闭后保存 `onboardingSeen=true`；进入课程时读取草稿；`LessonScreen.onDraftChange` 保存草稿；完成课程时保存 PNG Blob 与笔迹、标记课程完成并进入完成页。所有仓储异常统一显示家长协助提示，当前内存笔迹保持不变。

`src/main.tsx` 改为导入 `./app/App`、`./styles/theme.css` 和 `./styles/global.css`，并删除 Vite 模板组件及图标。

- [ ] **步骤 6：验证并提交**

运行：`npm test -- src/features && npm run build`

预期：短按不会清除数据，所有组件测试和构建通过。

```bash
git add src/features src/app/App.tsx src/main.tsx src/App.tsx src/App.css src/assets/react.svg
git commit -m "feat: add artwork gallery and parent controls"
```

## 任务 10：配置离线 PWA

**文件：**
- 修改：`vite.config.ts`
- 创建：`public/logo.svg`
- 创建：`pwa-assets.config.ts`
- 生成：`public/pwa-192x192.png`
- 生成：`public/pwa-512x512.png`
- 生成：`public/apple-touch-icon-180x180.png`
- 修改：`index.html`

- [ ] **步骤 1：建立并生成应用图标**

```bash
npm install -D @vite-pwa/assets-generator
```

`public/logo.svg` 使用奶油色圆角方形背景、陶土橙太阳和深棕手绘线条，不包含文字。配置并运行官方图标生成器：

```ts
// pwa-assets.config.ts
import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

export default defineConfig({
  preset: minimal2023Preset,
  images: ['public/logo.svg'],
})
```

```bash
npx pwa-assets-generator
```

- [ ] **步骤 2：配置 manifest 和预缓存**

```ts
VitePWA({
  registerType: 'prompt',
  includeAssets: ['logo.svg', 'apple-touch-icon-180x180.png'],
  manifest: {
    name: '小小画家',
    short_name: '小小画家',
    description: '给孩子的分步简笔画画板',
    theme_color: '#fff7e8',
    background_color: '#fff7e8',
    display: 'standalone',
    orientation: 'any',
    icons: [
      { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
})
```

- [ ] **步骤 3：增加 iPad 图标声明**

```html
<link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png" />
<meta name="theme-color" content="#fff7e8" />
```

- [ ] **步骤 4：验证生产预缓存**

运行：`npm run build && npx vite preview --host 127.0.0.1`

预期：`dist/` 中存在 manifest 和 service worker；断开网络后刷新仍能打开首页和课程资源。

- [ ] **步骤 5：提交**

```bash
git add package.json package-lock.json vite.config.ts pwa-assets.config.ts index.html public/logo.svg public/*.png public/*.ico
git commit -m "feat: make little artist installable offline"
```

## 任务 11：完成端到端验收

**文件：**
- 创建：`tests/e2e/child-flow.spec.ts`
- 创建：`tests/e2e/offline.spec.ts`
- 创建：`README.md`

- [ ] **步骤 1：编写孩子完成课程流程**

```ts
import { expect, test } from '@playwright/test'

test('child completes and finds a saved drawing', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '开始小太阳' }).click()
  await page.getByLabel('画画区域').dispatchEvent('pointerdown', { pointerId: 1, clientX: 300, clientY: 300 })
  await page.getByLabel('画画区域').dispatchEvent('pointerup', { pointerId: 1, clientX: 340, clientY: 340 })
  for (let index = 0; index < 3; index += 1) await page.getByRole('button', { name: '下一步' }).click()
  await page.getByRole('button', { name: '完成作品' }).click()
  await expect(page.getByText('你完成了一幅新作品')).toBeVisible()
  await page.getByRole('button', { name: '回到首页' }).click()
  await page.getByRole('button', { name: '我的作品' }).click()
  await expect(page.getByRole('img', { name: '小太阳作品' })).toBeVisible()
})
```

- [ ] **步骤 2：编写离线重开测试**

首次在线打开并等待 service worker 控制页面，创建作品后将浏览器上下文设为离线并重新加载。断言首页、课程卡和作品集仍可访问。

- [ ] **步骤 3：验证没有儿童数据外发**

在端到端测试中监听请求，完成一节课程后断言除当前应用源之外没有网络请求；同时断言页面没有请求摄像头、麦克风和位置权限的入口。

- [ ] **步骤 4：补充人工验收说明**

`README.md` 记录安装、开发、测试、静态部署、iPad 添加到主屏幕和首次亲子测试步骤。明确主屏幕安装实例之间不共享本地数据。

- [ ] **步骤 5：运行完整验证**

```bash
npm run check
npx playwright install webkit
npm run test:e2e
```

预期：单元测试、组件测试、生产构建、横屏 WebKit 和竖屏 WebKit 端到端测试全部通过。

- [ ] **步骤 6：在真实 iPad 上验收**

检查以下项目并记录结果：

- Safari 添加到主屏幕后可独立启动。
- 飞行模式下可打开全部课程和作品集。
- 手指绘画不滚动页面，触控笔可正常画线。
- 横竖屏旋转后笔迹位置不变。
- 退出后可恢复草稿，完成后可看到作品。
- 家长短按无法清空画布或全部数据。

- [ ] **步骤 7：提交**

```bash
git add tests README.md
git commit -m "test: verify tablet drawing journey"
```

## 完成定义

- 12 节课程均满足 4～6 步和短提示约束。
- 孩子可以完成“选择课程 → 跟画 → 保存 → 查看作品”流程。
- 课程切换、旋转屏幕、撤销和退出恢复不丢失已有笔迹。
- 横屏与竖屏 WebKit 测试通过，真实 iPad 触控验收通过。
- 安装后的 PWA 在离线状态下可访问全部课程和本地作品。
- 浏览器网络面板中没有儿童作品或个人数据上传请求。
