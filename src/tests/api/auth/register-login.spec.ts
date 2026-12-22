import { test, expect } from '../../../fixtures/base.fixture';
import type { LoginResponse } from '../../../api/models/auth.models';
import { describeTest } from '../../../utils/allure.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

test.describe('AUTH · API · Đăng ký và đăng nhập', () => {
  test('BK_AUTH_TC_106 — tài khoản vừa đăng ký đăng nhập được ngay', { tag: ['@API', '@Smoke'] }, async ({ bookApi }) => {
    await describeTest({
      title: 'Tài khoản vừa đăng ký đăng nhập được ngay, không cần kích hoạt',
      description:
        'Đăng ký bằng body hợp lệ rồi đăng nhập ngay bằng đúng email + mật khẩu; kỳ vọng 201 rồi 200 kèm accessToken.',
      severity: 'critical',
      tcId: 'BK_AUTH_TC_106',
      tags: ['API', 'Smoke', 'CriticalPath', 'auth'],
    });

    const name = TestDataGenerator.name('tc106');
    const email = TestDataGenerator.email('tc106');
    const password = TestDataGenerator.password();
    let token = '';

    try {
      await test.step('Act: Đăng ký tài khoản mới', async () => {
        const response = await bookApi.register({ name, email, password });
        expect(response.status(), 'Đăng ký phải trả 201').toBe(201);
        expect(await response.text(), 'Body đăng ký phải báo thành công').toContain('Register successfully');
      });

      await test.step('Assert: Đăng nhập ngay sau khi đăng ký', async () => {
        const response = await bookApi.login({ email, password });
        expect(response.status(), 'Đăng nhập ngay sau đăng ký phải trả 200').toBe(200);
        const body = (await response.json()) as LoginResponse;
        expect(body.accessToken, 'Phải có accessToken không rỗng').toBeTruthy();
        token = body.accessToken;
      });
    } finally {
      await test.step('Cleanup: Xoá tài khoản vừa tạo bằng token chính chủ', async () => {
        if (token) {
          const info = await bookApi.meInfo(token);
          await bookApi.deleteUser(token, info.id);
        }
      });
    }
  });
});
