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
    { name: 'ipad-landscape', use: { ...devices['iPad (gen 7) landscape'] } },
    { name: 'ipad-portrait', use: { ...devices['iPad (gen 7)'] } },
    { name: 'offline-chromium', testMatch: /offline\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
})
