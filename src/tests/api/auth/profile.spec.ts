import { test, expect } from '../../../fixtures/base.fixture';
import { markApiChanged } from '../../../api/api-changes';
import { expectResponse } from '../../../api/assertions';
import type { UserInfo } from '../../../api/models/auth.models';
import { tamperJwt } from '../../../api/session';
import { describeAuthApi } from '../../../utils/auth-api.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

const PASSWORD = 'Auto@12345';
const NEW_PASSWORD = 'Moi@67890';
const USER_KEYS = ['address', 'avatarUrl', 'config', 'email', 'id', 'name', 'phone'];
const MISSING_HEADER = 'Missing or invalid Authorization header';

test.describe('AUTH · API · Thông tin người dùng', () => {
  test('BK_AUTH_TC_091 — lấy thông tin người dùng hiện tại', { tag: ['@API', '@Smoke'] }, async ({ bookApi, createAccount }) => {
    await describeAuthApi('BK_AUTH_TC_091', 'Lấy thông tin người dùng hiện tại', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc091', PASSWORD));
    const response = await test.step('Act: GET /api/me', () => bookApi.me(userA.token));

    await test.step('Assert: 200, đủ khoá, các trường chữ là chuỗi', async () => {
      const info = await expectResponse<Record<string, unknown>>(bookApi.recorder, response, 200);
      for (const key of USER_KEYS.filter((name) => name !== 'config')) {
        expect.soft(typeof info[key], `${key} phải là chuỗi`).toBe('string');
      }
      expect(info).toHaveProperty('config');
      expect(info.id).not.toBe('');
    });
  });

  test('BK_AUTH_TC_092 — thông tin người dùng không lộ mật khẩu hay khoá thừa', { tag: ['@API', '@Security'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_092', 'Thông tin người dùng không lộ mật khẩu hay khoá ngoài danh sách', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc092', PASSWORD));
    const response = await test.step('Act: GET /api/me', () => bookApi.me(userA.token));

    await test.step('Assert: đúng 7 khoá, không có dữ liệu bí mật', async () => {
      const info = await expectResponse<Record<string, unknown>>(bookApi.recorder, response, 200);
      expect(Object.keys(info).sort()).toEqual(USER_KEYS);
      const raw = JSON.stringify(info);
      expect(/"(password|hash|salt|refetchToken)"/.test(raw), 'Không có khoá bí mật').toBe(false);
      expect(raw.includes(PASSWORD) || /"\$2[aby]\$/.test(raw), 'Không có mật khẩu hay chuỗi băm').toBe(false);
    });
  });

  for (const variant of [
    { id: 'a', label: 'đủ trường', extra: { phone: '0912345678', address: '12 Tràng Tiền' }, name: 'Auto Auth API Full' },
    { id: 'b', label: 'chỉ trường bắt buộc', extra: {}, name: 'Auto Auth API Min' },
    { id: 'c', label: 'Unicode và emoji', extra: { address: 'Số 5, ngõ 12 — Hà Nội' }, name: 'Nguyễn Thị Ánh 😀' },
  ]) {
    test(`BK_AUTH_TC_093 (${variant.id}) — thông tin khớp dữ liệu đăng ký: ${variant.label}`, { tag: ['@API', '@Regression'] }, async ({
      bookApi,
    }) => {
      await describeAuthApi('BK_AUTH_TC_093', `Thông tin trả về khớp dữ liệu đã đăng ký — ${variant.label}`, 'critical');
      const email = TestDataGenerator.email(`tc093${variant.id}`);
      const sent = { name: variant.name, email, ...variant.extra };
      await test.step('Arrange: Đăng ký', async () => {
        expect((await bookApi.register({ ...sent, password: PASSWORD })).status()).toBe(201);
      });
      const token = await test.step('Arrange: Đăng nhập', () => bookApi.loginToken(email, PASSWORD));
      const response = await test.step('Act: GET /api/me', () => bookApi.me(token));

      await test.step('Assert: trường đã gửi giữ nguyên, trường không gửi là rỗng', async () => {
        const info = await expectResponse<UserInfo>(bookApi.recorder, response, 200);
        expect(info).toMatchObject({ phone: '', address: '', ...sent });
        expect(info.config).toEqual({});
      });
    });
  }

  test('BK_AUTH_TC_094 — lấy thông tin không có token bị từ chối', { tag: ['@API', '@Security'] }, async ({ bookApi }) => {
    await describeAuthApi('BK_AUTH_TC_094', 'Lấy thông tin khi không có token bị từ chối', 'critical');
    const response = await test.step('Act: GET /api/me không Authorization', () => bookApi.me());

    await test.step('Assert: 401 thiếu header', async () => {
      expect(await expectResponse(bookApi.recorder, response, 401)).toEqual({ msg: MISSING_HEADER });
    });
  });

  for (const variant of [
    { id: 'a', label: 'token rác', token: () => 'abc.def.ghi' },
    { id: 'b', label: 'chữ ký bị sửa', token: (token: string) => tamperJwt(token, 2) },
    { id: 'c', label: 'payload bị sửa', token: (token: string) => tamperJwt(token, 1) },
    { id: 'd', label: 'JWT alg none', token: () => 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJ4In0.' },
  ]) {
    test(`BK_AUTH_TC_095 (${variant.id}) — ${variant.label} bị từ chối`, { tag: ['@API', '@Security'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_095', `Lấy thông tin với token không hợp lệ bị từ chối — ${variant.label}`, 'critical');
      const userA = await test.step('Arrange: Tạo userA', () => createAccount(`tc095${variant.id}`, PASSWORD));
      const response = await test.step('Act: GET /api/me', () => bookApi.me(variant.token(userA.token)));

      await test.step('Assert: 401 Unauthorized, không trả dữ liệu', async () => {
        expect(await response.json(), 'Không trả dữ liệu người dùng').not.toHaveProperty('email');
        await markApiChanged(response, 'badToken');
        const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 401);
        expect(body.msg).toBe('Unauthorized');
      });
    });
  }

  test('BK_AUTH_TC_096 — không nhận token qua cookie', { tag: ['@API', '@Security'] }, async ({ bookApi, createAccount }) => {
    await describeAuthApi('BK_AUTH_TC_096', 'Endpoint cần xác thực chỉ nhận token qua header, không nhận qua cookie', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc096', PASSWORD));
    const response = await test.step('Act: GET /api/me chỉ với cookie accessToken', () =>
      bookApi.me(undefined, { Cookie: `accessToken=${userA.token}` }));

    await test.step('Assert: 401 thiếu header', async () => {
      const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 401);
      expect(body.msg).toBe(MISSING_HEADER);
    });
  });

  test('BK_AUTH_TC_097 — token của tài khoản đã xoá không còn dùng được', { tag: ['@API', '@Security'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_097', 'Token của tài khoản đã bị xoá không còn dùng được', 'critical');
    const userD = await test.step('Arrange: Tạo userD', () => createAccount('tc097', PASSWORD));
    await test.step('Act: userD tự xoá chính mình', async () => {
      await expectResponse(bookApi.recorder, await bookApi.deleteUser(userD.token, userD.id), 200);
      bookApi.recorder.markDeleted(userD.email);
    });

    await test.step('Assert: token cũ → 401 User no longer exists', async () => {
      const response = await bookApi.me(userD.token);
      await markApiChanged(response, 'revokedToken');
      const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 401);
      expect(body.msg).toBe('User no longer exists');
    });
  });
});

test.describe('AUTH · API · Hồ sơ và đổi mật khẩu', () => {
  test('BK_AUTH_TC_098 — cập nhật tên hiển thị qua hồ sơ', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_098', 'Cập nhật tên hiển thị qua hồ sơ', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc098', PASSWORD));
    const response = await test.step('Act: PATCH /api/profile đổi tên', () =>
      bookApi.updateProfile(userA.token, { name: TestDataGenerator.name('tc098') }));

    await test.step('Assert: 200 kèm msg', async () => {
      const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 200);
      expect(typeof body.msg).toBe('string');
    });
  });

  test('BK_AUTH_TC_099 — thông tin người dùng phản ánh tên vừa cập nhật', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_099', 'Thông tin người dùng phản ánh tên vừa cập nhật', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc099', PASSWORD));
    const name = TestDataGenerator.name('tc099');
    await test.step('Act: PATCH /api/profile đổi tên', () => bookApi.updateProfile(userA.token, { name }));

    await test.step('Assert: GET /api/me trả tên mới', async () => {
      const info = await expectResponse<UserInfo>(bookApi.recorder, await bookApi.me(userA.token), 200);
      expect(info.name).toBe(name);
    });
  });

  test('BK_AUTH_TC_100 — cập nhật hồ sơ không có token bị từ chối', { tag: ['@API', '@Security'] }, async ({ bookApi }) => {
    await describeAuthApi('BK_AUTH_TC_100', 'Cập nhật hồ sơ khi không có token bị từ chối', 'critical');
    const response = await test.step('Act: PATCH /api/profile không Authorization', () =>
      bookApi.updateProfile(undefined, { name: 'Hacker' }));

    await test.step('Assert: 401 thiếu header', async () => {
      const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 401);
      expect(body.msg).toBe(MISSING_HEADER);
    });
  });

  for (const tc of [
    { id: 'BK_AUTH_TC_102', title: 'Đổi mật khẩu qua hồ sơ' },
    { id: 'BK_AUTH_TC_103', title: 'Đăng nhập được bằng mật khẩu mới sau khi đổi' },
    { id: 'BK_AUTH_TC_104', title: 'Mật khẩu cũ bị từ chối sau khi đổi' },
  ]) {
    test(`${tc.id} — ${tc.title.toLowerCase()}`, { tag: ['@API', '@Security', '@KnownBug'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi(tc.id, tc.title, 'critical');
      const userE = await test.step('Arrange: Tạo userE', () => createAccount(tc.id.slice(-5), PASSWORD));
      const changed = await test.step('Act: PATCH /api/profile đổi mật khẩu', () => {
        bookApi.recorder.addPassword(userE.email, NEW_PASSWORD);
        return bookApi.updateProfile(userE.token, { password: NEW_PASSWORD, password_old: PASSWORD });
      });

      await test.step(`Assert: ${tc.title}`, async () => {
        if (tc.id === 'BK_AUTH_TC_102') {
          const body = await expectResponse<{ msg: string }>(bookApi.recorder, changed, 200);
          expect(typeof body.msg).toBe('string');
        } else if (tc.id === 'BK_AUTH_TC_103') {
          const response = await bookApi.login({ email: userE.email, password: NEW_PASSWORD });
          await expectResponse(bookApi.recorder, response, 200);
        } else {
          const response = await bookApi.login({ email: userE.email, password: PASSWORD });
          await markApiChanged(response, 'badCredentials');
          const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 400);
          expect(body.msg).toBe('Invalid password.');
        }
      });
    });
  }
});
