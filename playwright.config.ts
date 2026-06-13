import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: process.env.GITHUB_ACTIONS ? 'http://127.0.0.1:5173/little-artist/' : 'http://127.0.0.1:5173/',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 5173',
    port: 5173,
    reuseExistingServer: !process.env.GITHUB_ACTIONS,
  },
  projects: [
    { name: 'ipad-landscape', testMatch: /(?:child-flow|offline)\.spec\.ts/, use: { ...devices['iPad (gen 7) landscape'] } },
    { name: 'ipad-portrait', testMatch: /(?:child-flow|offline)\.spec\.ts/, use: { ...devices['iPad (gen 7)'] } },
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
    { name: 'offline-chromium', testMatch: /offline\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
})
