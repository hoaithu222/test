// playwright.config.js
// ==============================================================
// PLAYWRIGHT CONFIGURATION — CellphoneS Automation Testing
// ==============================================================
// Chế độ chạy (điều chỉnh qua biến môi trường):
//   npm test              → headed, slowMo=800 (demo mode)
//   npm run test:fast     → headless, slowMo=0 (nhanh nhất)
//   npm run test:ui       → Playwright UI Mode (tương tác)
//   npm run test:debug    → Debug từng bước
// ==============================================================

import { defineConfig, devices } from '@playwright/test';

// ─── Đọc biến môi trường để linh hoạt ───────────────────────
const IS_CI      = process.env.CI === 'true';
const IS_FAST    = process.env.FAST === 'true';
const IS_DEBUG   = process.env.DEBUG_MODE === 'true';

const HEADLESS   = IS_CI || IS_FAST || process.env.HEADLESS === 'true' ? true : false;
const SLOW_MO    = IS_FAST || IS_CI ? 0 : Number(process.env.SLOW_MO ?? 800);
const SCREENSHOT = process.env.SCREENSHOT ?? (IS_CI ? 'on' : 'only-on-failure');
const VIDEO      = IS_CI ? 'on' : (IS_FAST ? 'off' : 'retain-on-failure');

export default defineConfig({
  testDir: './tests',

  // Timeout tổng cho mỗi test (ms)
  timeout: IS_FAST ? 30_000 : 60_000,

  // Expect timeout (assertions)
  expect: { timeout: 10_000 },

  // Thử lại khi fail — giảm test flaky
  retries: IS_CI ? 2 : 1,

  // workers=1: Chạy tuần tự để tránh xung đột giỏ hàng
  workers: 1,
  fullyParallel: false,

  // ── Reporters ─────────────────────────────────────────────
  reporter: [
    // HTML report đẹp — tự động mở sau khi chạy xong
    ['html', {
      open: IS_CI ? 'never' : 'on-failure',
      outputFolder: 'playwright-report',
    }],

    // JSON — để dashboard tùy chỉnh đọc kết quả
    ['json', { outputFile: 'test-results/results.json' }],

    // JUnit XML — cho CI/CD (GitHub Actions, Jenkins)
    ['junit', { outputFile: 'test-results/junit.xml' }],

    // Terminal — hiển thị trực tiếp khi chạy
    IS_CI ? ['github'] : ['list'],
  ],

  use: {
    baseURL: 'https://cellphones.com.vn',

    headless: HEADLESS,
    viewport: { width: 1366, height: 768 },

    // Ảnh chụp — 'on' để có ảnh trong report
    screenshot: SCREENSHOT,

    // Video — 'on' khi CI để debug, 'retain-on-failure' khi local
    video: VIDEO,

    // Trace — để debug khi retry
    trace: IS_CI ? 'on' : 'on-first-retry',

    // Timeout cho actions (click, fill, ...)
    actionTimeout:    IS_FAST ? 10_000 : 15_000,
    navigationTimeout: IS_FAST ? 20_000 : 30_000,

    // Làm chậm (ms) — đặt 0 để chạy nhanh, 500-1000 để demo
    slowMo: SLOW_MO,

    // Chống anti-bot detection
    extraHTTPHeaders: {
      'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8',
    },
  },

  // Thư mục lưu kết quả thô
  outputDir: 'test-results',

  // Global setup/teardown
  globalSetup:    './scripts/global-setup.js',
  globalTeardown: './scripts/global-teardown.js',

  // ── Projects (Browsers) ───────────────────────────────────
  projects: [
    {
      name: 'Chrome Desktop',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: [
            '--disable-blink-features=AutomationControlled',
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
          ],
        },
      },
    },

    // Mở comment khi cần test thêm browser / device:
    // {
    //   name: 'Firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'Mobile Chrome (Android)',
    //   use: { ...devices['Pixel 7'] },
    // },
    // {
    //   name: 'Mobile Safari (iPhone)',
    //   use: { ...devices['iPhone 14'] },
    // },
  ],
});
