import { test, expect } from '../../../fixtures/base.fixture';
import { markApiChanged } from '../../../api/api-changes';
import { expectResponse } from '../../../api/assertions';
import type { LoginResponse } from '../../../api/models/auth.models';
import { openSession, refreshCookie, tamperJwt } from '../../../api/session';
import { describeAuthApi } from '../../../utils/auth-api.meta';

const PASSWORD = 'Auto@12345';
const JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;

test.describe('AUTH · API · Làm mới token và đăng xuất', () => {
  test('BK_AUTH_TC_082 — làm mới token trả đủ msg, accessToken, exp', { tag: ['@API', '@Smoke'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_082', 'Làm mới token thành công trả đủ msg, accessToken, exp', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc082', PASSWORD));
    const session = await test.step('Arrange: Đăng nhập lấy cookie', () => openSession(bookApi, userA.email, PASSWORD));
    const response = await test.step('Act: Làm mới token bằng cookie', () =>
      bookApi.refetchToken(refreshCookie(session.refreshToken)));

    await test.step('Assert: 200, đúng schema', async () => {
      const body = await expectResponse<LoginResponse>(bookApi.recorder, response, 200);
      expect(body.msg).toContain('Refetch token successfully');
      expect(JWT.test(body.accessToken), 'accessToken phải là JWT 3 đoạn').toBe(true);
      expect(typeof body.exp).toBe('string');
      expect(body.exp).not.toBe('');
    });
  });

  test('BK_AUTH_TC_083 — access token mới dùng được, đúng tài khoản', { tag: ['@API', '@Regression'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_083', 'Access token mới từ làm mới token dùng được, đúng tài khoản', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc083', PASSWORD));
    const session = await test.step('Arrange: Đăng nhập', () => openSession(bookApi, userA.email, PASSWORD));
    const response = await test.step('Act: Làm mới token', () =>
      bookApi.refetchToken(refreshCookie(session.refreshToken)));

    await test.step('Assert: GET /api/me bằng token mới trả đúng userA', async () => {
      const { accessToken } = await expectResponse<LoginResponse>(bookApi.recorder, response, 200);
      const info = await expectResponse<{ email: string }>(bookApi.recorder, await bookApi.me(accessToken), 200);
      expect(info.email).toBe(userA.email);
    });
  });

  test('BK_AUTH_TC_084 — thiếu cookie refetchToken bị từ chối kể cả có Bearer', { tag: ['@API', '@Regression'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_084', 'Thiếu cookie refetchToken bị từ chối, kể cả khi có Bearer hợp lệ', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc084', PASSWORD));

    for (const headers of [{}, { Authorization: `Bearer ${userA.token}` }] as Record<string, string>[]) {
      const label = headers.Authorization ? 'b · có Bearer' : 'a · không header';
      await test.step(`Act + Assert: biến thể ${label} → 422`, async () => {
        const error = await expectResponse<{ msg: string; fields?: { refetchToken?: string[] } }>(
          bookApi.recorder,
          await bookApi.refetchToken(headers),
          422,
        );
        expect.soft(error.msg).toBe('Invalid data.');
        expect(error.fields?.refetchToken?.join(' ')).toContain("Property 'refetchToken' is missing");
      });
    }
  });

  for (const variant of [
    { id: 'a', label: 'chuỗi rác', value: () => 'abc' },
    { id: 'b', label: 'access token đặt nhầm vào cookie', value: (access: string) => access },
    { id: 'c', label: 'refetchToken bị sửa', value: (_: string, refresh: string) => `${refresh}x` },
    { id: 'd', label: 'chuỗi rỗng', value: () => '' },
  ]) {
    test(`BK_AUTH_TC_085 (${variant.id}) — cookie ${variant.label} bị từ chối`, { tag: ['@API', '@Security'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_085', `Cookie refetchToken không hợp lệ bị từ chối — ${variant.label}`, 'critical');
      const userA = await test.step('Arrange: Tạo userA', () => createAccount(`tc085${variant.id}`, PASSWORD));
      const session = await test.step('Arrange: Đăng nhập', () => openSession(bookApi, userA.email, PASSWORD));
      const response = await test.step('Act: Làm mới token bằng cookie không hợp lệ', () =>
        bookApi.refetchToken(refreshCookie(variant.value(session.accessToken, session.refreshToken))));

      await test.step('Assert: 404 Invalid token, không cấp accessToken', async () => {
        expect(await expectResponse(bookApi.recorder, response, 404)).toEqual({ msg: 'Invalid token.' });
      });
    });
  }

  for (const header of [
    { id: 'a', label: 'không gửi Authorization', headers: {} as Record<string, string> },
    { id: 'b', label: 'gửi token rác', headers: { Authorization: 'Bearer abc.def.ghi' } as Record<string, string> },
  ]) {
    test(`BK_AUTH_TC_108 (${header.id}) — làm mới token công khai khi ${header.label}`, { tag: ['@API', '@Regression'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_108', `Làm mới token chỉ dựa vào cookie — ${header.label}`, 'critical');
      const userA = await test.step('Arrange: Tạo userA', () => createAccount(`tc108${header.id}`, PASSWORD));
      const session = await test.step('Arrange: Đăng nhập', () => openSession(bookApi, userA.email, PASSWORD));
      const response = await test.step('Act: Làm mới token', () =>
        bookApi.refetchToken({ ...refreshCookie(session.refreshToken), ...header.headers }));

      await test.step('Assert: 200 và có accessToken', async () => {
        const body = await expectResponse<LoginResponse>(bookApi.recorder, response, 200);
        expect(JWT.test(body.accessToken)).toBe(true);
      });
    });
  }

  test('BK_AUTH_TC_086 — đăng xuất thành công bằng Bearer', { tag: ['@API', '@Smoke'] }, async ({ bookApi, createAccount }) => {
    await describeAuthApi('BK_AUTH_TC_086', 'Đăng xuất thành công bằng Bearer hợp lệ', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc086', PASSWORD));
    const response = await test.step('Act: Đăng xuất không gửi cookie', () => bookApi.logout(userA.token));

    await test.step('Assert: 200, báo thành công, không Set-Cookie', async () => {
      const body = await expectResponse<{ msg: string }>(bookApi.recorder, response, 200);
      expect(body.msg).toContain('Logout successfully');
      expect(response.headers()['set-cookie']).toBeUndefined();
    });
  });

  test('BK_AUTH_TC_088 — đăng xuất không có token bị từ chối', { tag: ['@API', '@Security'] }, async ({ bookApi }) => {
    await describeAuthApi('BK_AUTH_TC_088', 'Đăng xuất không có token bị từ chối', 'critical');
    const response = await test.step('Act: Đăng xuất không Authorization', () => bookApi.logout());

    await test.step('Assert: 401, body rỗng', async () => {
      await markApiChanged(response, 'missingHeader');
      expect(await expectResponse(bookApi.recorder, response, 401)).toEqual({});
    });
  });

  for (const variant of [
    { id: 'a', label: 'token rác', header: () => 'Bearer abc.def.ghi' },
    { id: 'b', label: 'chữ ký bị sửa', header: (token: string) => `Bearer ${tamperJwt(token, 2)}` },
    { id: 'c', label: 'thiếu tiền tố Bearer', header: (token: string) => token },
    { id: 'd', label: 'sai scheme Basic', header: () => 'Basic YWJjOmRlZg==' },
  ]) {
    test(`BK_AUTH_TC_089 (${variant.id}) — đăng xuất với ${variant.label} bị từ chối`, { tag: ['@API', '@Security'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_089', `Đăng xuất với token không hợp lệ bị từ chối — ${variant.label}`, 'critical');
      const userA = await test.step('Arrange: Tạo userA', () => createAccount(`tc089${variant.id}`, PASSWORD));
      const response = await test.step('Act: Đăng xuất', () =>
        bookApi.logoutWithHeader(variant.header(userA.token)));

      await test.step('Assert: 401, body rỗng', async () => {
        await markApiChanged(response, variant.id < 'c' ? 'badToken' : 'missingHeader');
        expect(await expectResponse(bookApi.recorder, response, 401)).toEqual({});
      });
    });
  }

  test('BK_AUTH_TC_090 — sau đăng xuất, refetchToken của phiên không còn dùng được', { tag: ['@API', '@Security', '@KnownBug'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_090', 'Sau đăng xuất, refetchToken của phiên đó không còn làm mới được token', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc090', PASSWORD));
    const session = await test.step('Arrange: Đăng nhập', () => openSession(bookApi, userA.email, PASSWORD));
    const cookie = refreshCookie(session.refreshToken);

    await test.step('Arrange: Xác nhận cookie đang sống', async () => {
      expect((await bookApi.refetchToken(cookie)).status()).toBe(200);
    });
    await test.step('Act: Đăng xuất kèm cookie', async () => {
      const response = await bookApi.logout(session.accessToken, cookie);
      expect((await expectResponse<{ msg: string }>(bookApi.recorder, response, 200)).msg).toContain('Logout successfully');
    });
    await test.step('Assert: cookie cũ bị từ chối 404', async () => {
      const response = await bookApi.refetchToken(cookie);
      expect(await expectResponse(bookApi.recorder, response, 404)).toEqual({ msg: 'Invalid token.' });
    });
  });
});
