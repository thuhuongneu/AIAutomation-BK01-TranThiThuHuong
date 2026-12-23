import { test, expect } from '../../../fixtures/base.fixture';
import { expectResponse } from '../../../api/assertions';
import type { UserInfo } from '../../../api/models/auth.models';
import { describeAuthApi } from '../../../utils/auth-api.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';
import data from '../../../../test-data/auth/register-login-variants.json';

interface ErrorBody {
  msg: string;
  fields?: Record<string, string[] | undefined>;
}

const PASSWORD = 'Auto@12345';

test.describe('AUTH · API · Đăng ký', () => {
  test('BK_AUTH_TC_059 — đăng ký thành công đủ trường, không cần token', { tag: ['@API', '@Smoke'] }, async ({ bookApi }) => {
    await describeAuthApi('BK_AUTH_TC_059', 'Đăng ký thành công với body đủ trường, không cần token', 'critical');
    const response = await test.step('Act: Đăng ký không gửi Authorization', () =>
      bookApi.register({
        name: TestDataGenerator.name('tc059'),
        email: TestDataGenerator.email('tc059'),
        password: PASSWORD,
        phone: TestDataGenerator.phone(),
        address: '12 Tràng Tiền',
      }));

    await test.step('Assert: 201, báo thành công, không mở phiên', async () => {
      const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 201);
      expect(body.msg).toContain('Register successfully');
      expect(response.headers()['set-cookie'], 'Đăng ký không được set cookie').toBeUndefined();
    });
  });

  test('BK_AUTH_TC_061 — thiếu hoặc sai kiểu name bị từ chối', { tag: ['@API', '@Regression'] }, async ({ bookApi }) => {
    await describeAuthApi('BK_AUTH_TC_061', 'Thiếu hoặc sai kiểu name bị từ chối khi đăng ký', 'critical');
    const email = TestDataGenerator.email('tc061');
    const bodies = [
      { label: 'a · không có name', body: { email, password: PASSWORD } },
      { label: 'b · name là số', body: { name: 123, email, password: PASSWORD } },
    ];

    for (const { label, body } of bodies) {
      await test.step(`Act + Assert: biến thể ${label} → 422 ở fields.name`, async () => {
        const error = await expectResponse<ErrorBody>(bookApi.recorder, await bookApi.register(body), 422);
        expect.soft(error.msg).toBe('Invalid data.');
        expect(error.fields?.name?.length, 'fields.name phải có ít nhất 1 thông báo').toBeGreaterThan(0);
      });
    }

    await test.step('Assert: chưa có tài khoản nào — đăng ký lại với name hợp lệ được 201', async () => {
      const response = await bookApi.register({ name: TestDataGenerator.name('tc061'), email, password: PASSWORD });
      expect(response.status()).toBe(201);
    });
  });

  test('BK_AUTH_TC_062 — thiếu email bị từ chối với lỗi thiếu field', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({
    bookApi,
  }) => {
    await describeAuthApi('BK_AUTH_TC_062', 'Thiếu email bị từ chối với lỗi thiếu field', 'critical');
    const response = await test.step('Act: Đăng ký không có khoá email', () =>
      bookApi.register({ name: TestDataGenerator.name('tc062'), password: PASSWORD }));

    await test.step('Assert: 422 báo thiếu field email', async () => {
      const error = await expectResponse<ErrorBody>(bookApi.recorder, response, 422);
      expect(error.fields?.email?.join(' ')).toContain("Expected property 'email'");
    });
  });

  test('BK_AUTH_TC_063 — thiếu password bị từ chối', { tag: ['@API', '@Regression'] }, async ({ bookApi }) => {
    await describeAuthApi('BK_AUTH_TC_063', 'Thiếu password bị từ chối khi đăng ký', 'critical');
    const response = await test.step('Act: Đăng ký không có khoá password', () =>
      bookApi.register({ name: TestDataGenerator.name('tc063'), email: TestDataGenerator.email('tc063') }));

    await test.step('Assert: 422 ở fields.password', async () => {
      const error = await expectResponse<ErrorBody>(bookApi.recorder, response, 422);
      expect.soft(error.msg).toBe('Invalid data.');
      expect(error.fields?.password?.join(' ')).toContain("Expected property 'password' to be string but found: undefined");
    });
  });

  test('BK_AUTH_TC_065 — đăng ký trùng email bị từ chối, mật khẩu cũ không đổi', { tag: ['@API', '@Regression'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_065', 'Đăng ký trùng email bị từ chối, mật khẩu cũ không đổi', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc065', PASSWORD));
    const response = await test.step('Act: Đăng ký lại bằng email của userA', () =>
      bookApi.register({ name: 'Auto Auth API Dup', email: userA.email, password: 'Khac@12345' }));

    await test.step('Assert: 422 đúng body và userA vẫn đăng nhập được', async () => {
      const error = await expectResponse<ErrorBody>(bookApi.recorder, response, 422);
      expect(error).toEqual({ msg: 'Email already exists.', fields: { email: ['Email already exists.'] } });
      expect((await bookApi.login({ email: userA.email, password: PASSWORD })).status()).toBe(200);
    });
  });

  test('BK_AUTH_TC_066 — kiểm trùng email không phân biệt hoa thường', { tag: ['@API', '@Regression'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_066', 'Kiểm trùng email không phân biệt hoa thường', 'critical');
    const userA = await test.step('Arrange: Tạo userA bằng email chữ thường', () => createAccount('tc066', PASSWORD));
    const variants = [userA.email.toUpperCase(), userA.email.replace(/(^|[_@.])([a-z])/g, (m) => m.toUpperCase())];

    for (const email of variants) {
      await test.step(`Act + Assert: ${email} → 422 email đã tồn tại`, async () => {
        const response = await bookApi.register({ name: 'Auto Auth API Case', email, password: PASSWORD });
        const error = await expectResponse<ErrorBody>(bookApi.recorder, response, 422);
        expect(error.msg).toBe('Email already exists.');
      });
    }
  });

  test('BK_AUTH_TC_067 — trường đặc quyền gửi kèm khi đăng ký không có tác dụng', { tag: ['@API', '@Security'] }, async ({
    bookApi,
  }) => {
    await describeAuthApi('BK_AUTH_TC_067', 'Trường đặc quyền gửi kèm khi đăng ký không có tác dụng', 'critical');
    const email = TestDataGenerator.email('tc067');
    const customId = `custom-id-${TestDataGenerator.token()}`;
    const response = await test.step('Act: Đăng ký kèm role, isAdmin, isActive, id, config', () =>
      bookApi.register({
        name: 'Auto Auth API Mass',
        email,
        password: PASSWORD,
        role: 'admin',
        isAdmin: true,
        isActive: false,
        id: customId,
        config: { theme: 'hacked' },
      }));

    await test.step('Assert: bị từ chối 422, hoặc 201 nhưng trường lạ không được ghi', async () => {
      expect([201, 422]).toContain(response.status());
      if (response.status() !== 201) {
        return;
      }
      const token = await bookApi.loginToken(email, PASSWORD);
      const info = await expectResponse<UserInfo>(bookApi.recorder, await bookApi.me(token), 200);
      expect(Object.keys(info).sort()).toEqual(['address', 'avatarUrl', 'config', 'email', 'id', 'name', 'phone']);
      expect(info.id).not.toBe(customId);
    });
  });

  for (const { variant, label, name, repeatA } of data.tc068_names as { variant: string; label: string; name: string; repeatA?: number }[]) {
    test(`BK_AUTH_TC_068 (${variant}) — name ${label} không gây lỗi máy chủ`, { tag: ['@API', '@Security'] }, async ({ bookApi }) => {
      await describeAuthApi('BK_AUTH_TC_068', `Chuỗi đặc biệt ở name không gây lỗi máy chủ — ${label}`, 'critical');
      const sent = repeatA ? 'A'.repeat(repeatA) : name;
      const email = TestDataGenerator.email(`tc068${variant}`);
      const response = await test.step('Act: Đăng ký với name đặc biệt', () =>
        bookApi.register({ name: sent, email, password: PASSWORD }));

      await test.step('Assert: 201 lưu nguyên văn, hoặc 422 ở fields.name; không 500', async () => {
        expect([201, 422]).toContain(response.status());
        expect(bookApi.recorder.durationOf(response), 'Không treo quá 10 giây').toBeLessThan(10_000);
        if (response.status() === 422) {
          const error = (await response.json()) as ErrorBody;
          expect(error.fields?.name).toBeDefined();
          expect(await response.text()).not.toMatch(/ at .+:\d+|prisma|sequelize|SELECT /i);
          return;
        }
        const token = await bookApi.loginToken(email, PASSWORD);
        expect((await bookApi.meInfo(token)).name).toBe(sent);
      });
    });
  }
});
