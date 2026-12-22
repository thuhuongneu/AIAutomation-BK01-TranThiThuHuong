import { test as base } from './base.fixture';

/**
 * Fixture Web: chụp ảnh trạng thái cuối cho MỌI test (PASS lẫn FAIL) trong teardown,
 * theo reporting_rules.md mục 3.
 */
export const test = base.extend<{ autoScreenshot: void }>({
  autoScreenshot: [
    async ({ page }, use, testInfo) => {
      await use();
      const failed = testInfo.status !== testInfo.expectedStatus;
      const name = failed ? 'trang_thai_khi_that_bai' : 'trang_thai_cuoi_cua_test';
      if (!page.isClosed()) {
        await testInfo.attach(name, {
          body: await page.screenshot({ fullPage: true }),
          contentType: 'image/png',
        });
      }
    },
    { auto: true },
  ],
});

export { expect } from './base.fixture';
