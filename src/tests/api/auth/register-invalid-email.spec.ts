import { test, expect } from '../../../fixtures/base.fixture';
import type { LoginResponse } from '../../../api/models/auth.models';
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

      const password = 'Auto@12345';
      let status = 0;

      try {
        const response = await test.step('Act: Đăng ký với email sai định dạng', async () => {
          const result = await bookApi.register({ name: TestDataGenerator.name('tc064'), email, password });
          status = result.status();
          return result;
        });

        await test.step('Assert: Bị từ chối 422 và báo lỗi ở trường email', async () => {
          expect(status, 'Email sai định dạng phải bị từ chối với 422').toBe(422);
          const body = (await response.json()) as { fields?: { email?: string[] } };
          expect(body.fields?.email?.join(' '), 'fields.email phải nêu lỗi định dạng').toContain(
            "Property 'email' should be email",
          );
        });
      } finally {
        if (status === 201) {
          await test.step('Cleanup: Xoá tài khoản lỡ được tạo', async () => {
            const login = await bookApi.login({ email, password });
            const { accessToken } = (await login.json()) as LoginResponse;
            const info = await bookApi.meInfo(accessToken);
            await bookApi.deleteUser(accessToken, info.id);
          });
        }
      }
    });
  }
});
