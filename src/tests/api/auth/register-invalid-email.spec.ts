import { test, expect } from '../../../fixtures/base.fixture';
import { expectResponse } from '../../../api/assertions';
import { describeTest } from '../../../utils/allure.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';
import variants from '../../../../test-data/auth/register-invalid-email.json';

test.describe('AUTH · API · Đăng ký với email sai định dạng', () => {
  for (const { variant, label, email } of variants) {
    test(`BK_AUTH_TC_064 (${variant}) — email sai định dạng bị từ chối: ${label}`, { tag: ['@API', '@Regression', '@Security'] }, async ({
      bookApi,
    }) => {
      await describeTest({
        title: `Email sai định dạng bị từ chối khi đăng ký — ${label}`,
        description: `Đăng ký với email biến thể "${variant}" (${label}); kỳ vọng 422, lỗi ở trường email, không tạo tài khoản.`,
        severity: 'critical',
        tcId: 'BK_AUTH_TC_064',
        tags: ['API', 'Regression', 'Security', 'NeedsVerify', 'auth'],
      });

      const response = await test.step('Act: Đăng ký với email sai định dạng', () =>
        bookApi.register({ name: TestDataGenerator.name('tc064'), email, password: 'Auto@12345' }));

      await test.step('Assert: Bị từ chối 422 và báo lỗi ở trường email', async () => {
        const body = await expectResponse<{ fields?: { email?: string[] } }>(bookApi.recorder, response, 422);
        expect(body.fields?.email?.join(' '), 'fields.email phải nêu lỗi định dạng').toContain(
          "Property 'email' should be email",
        );
      });
    });
  }
});
