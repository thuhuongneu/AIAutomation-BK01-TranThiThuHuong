import { defineConfig } from '@playwright/test';
import { env } from './src/utils/env.config';

const isCI = Boolean(process.env.CI);

/** Số luồng theo project: API tối đa 3 (server dùng chung), Android 1 (một emulator), còn lại WORKERS. */
function resolveWorkers(): number {
  const args = process.argv.join(' ');
  if (args.includes('--project=api') || args.includes('--project api')) {
    return Math.min(env.workers, env.apiWorkers);
  }
  if (args.includes('--project=mobile') || args.includes('--project mobile')) {
    return 1;
  }
  return env.workers;
}

export default defineConfig({
  testDir: './src/tests',
  globalSetup: './src/setup/global-setup.ts',
  outputDir: 'reports/test-artifacts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: resolveWorkers(),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['allure-playwright', { resultsDir: 'reports/allure-results' }],
  ],
  projects: [
    {
      name: 'api',
      testDir: './src/tests/api',
      use: { baseURL: env.apiBaseUrl },
    },
    {
      name: 'web',
      testDir: './src/tests/web',
      // Server dùng chung: đã đo đăng nhập + /api/me mất hơn 10 giây.
      timeout: 90_000,
      expect: { timeout: 20_000 },
      use: {
        baseURL: env.webBaseUrl,
        browserName: 'chromium',
        channel: 'chrome',
        locale: 'en-US',
        // Chạy ẩn mặc định (máy yếu không chịu được nhiều cửa sổ); cần xem thì thêm --headed.
        headless: true,
        viewport: isCI ? { width: 1920, height: 1080 } : { width: 1600, height: 750 },
        // Trace chứa giá trị đã nhập và không che được, nên tắt trên CI (report bị upload).
        trace: isCI ? 'off' : 'retain-on-failure',
      },
    },
    {
      name: 'mobile',
      testDir: './src/tests/mobile',
      timeout: 300_000,
      // `page` chỉ dùng cho bước Web của TC E2E.
      use: {
        baseURL: env.webBaseUrl,
        browserName: 'chromium',
        channel: 'chrome',
        locale: 'en-US',
        headless: true,
        viewport: { width: 1600, height: 750 },
      },
    },
  ],
});
