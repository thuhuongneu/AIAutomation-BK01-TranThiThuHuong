import { test, expect } from '../../../fixtures/web.fixture';
import { describeTest } from '../../../utils/allure.meta';

test.describe('FRAMEWORK · Web · Kiểm tra khung chạy', () => {
  test('Trang chủ Book mở được và có tiêu đề', async ({ page }) => {
    await describeTest({
      title: 'Trang chủ hệ thống Book mở được',
      description: 'Kiểm tra khung Web: trình duyệt mở được trang chủ và có tiêu đề; ảnh cuối test được đính kèm.',
      severity: 'minor',
      tcId: 'FRAMEWORK_WEB_SMOKE',
      tags: ['Web', 'Framework'],
    });

    await test.step('Arrange: Mở trang chủ', async () => {
      await page.goto('/');
    });

    await test.step('Assert: Trang có tiêu đề', async () => {
      await expect(page, 'Trang chủ phải có tiêu đề').toHaveTitle(/.+/);
    });
  });
});
