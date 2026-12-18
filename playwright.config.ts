import { defineConfig } from '@playwright/test'

// 本番と同じ静的ファイルを、リポジトリ名に相当するサブディレクトリから読む。
const baseURL = 'http://127.0.0.1:4173/trip-test/'
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL, actionTimeout: 7500, locale: 'ja-JP', timezoneId: 'Asia/Tokyo', headless: true },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --base /trip-test/',
    url: baseURL,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'mobile', testMatch: 'app.spec.ts', use: { browserName: 'chromium', ...phone } },
    { name: 'desktop', testMatch: 'app.spec.ts', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'webkit', testMatch: 'app.spec.ts', use: { browserName: 'webkit', ...phone } },
    { name: 'ai', testMatch: 'model.spec.ts', use: { browserName: 'chromium', channel: 'chromium', ...phone } },
  ],
})
