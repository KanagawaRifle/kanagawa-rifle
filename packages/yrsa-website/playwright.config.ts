import { defineConfig, devices } from '@playwright/test';

/**
 * 射撃場のページの E2E（e2e/）。npm run -w @acme/yrsa-website test:e2e で、E2E 用にビルドした本番サーバーを確かめる
 *
 * 予定表（Google Calendar API）はブラウザでは route で、サーバーでは e2e/calendar-preload.mjs で同じ予定を返し、外部に接続しない。
 * 地図の埋め込み（Google マップ）などほかのサイトへの要求は止める（e2e/range.spec.ts）。
 */
const port = 3300;
/** next start の前に置く HTTPS（HTTP/2）のプロキシ（scripts/quality-h2-proxy.mjs）。本番と同じく HTTPS で開く */
const httpsPort = 3301;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    // サイトの CSP の upgrade-insecure-requests で、WebKit は http のページの中の移動を https に上げてつながらなくなるので、
    // 本番と同じく HTTPS で開く（自己署名の証明書）
    baseURL: `https://localhost:${httpsPort}`,
    ignoreHTTPSErrors: true,
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
  ],
  webServer: [
    {
      command: `next start --hostname 127.0.0.1 --port ${port}`,
      url: `http://127.0.0.1:${port}/shooting-range`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { NODE_OPTIONS: '--import ./e2e/calendar-preload.mjs' },
    },
    {
      command: `node scripts/quality-h2-proxy.mjs ${httpsPort} ${port}`,
      url: `https://localhost:${httpsPort}/shooting-range`,
      ignoreHTTPSErrors: true,
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
