import { test, expect } from '../../../fixtures/base.fixture';
import { markApiChanged } from '../../../api/api-changes';
import { expectLoginSchema, expectResponse, setCookies } from '../../../api/assertions';
import type { LoginResponse } from '../../../api/models/auth.models';
import { describeAuthApi } from '../../../utils/auth-api.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';
import data from '../../../../test-data/auth/register-login-variants.json';

interface ErrorBody {
  msg: string;
  fields?: Record<string, string[] | undefined>;
}

const PASSWORD = 'Auto@12345';
const INVALID_PASSWORD_BODY = {
  msg: 'Invalid password.',
  fields: { password: ['Invalid password, please try again.'] },
};
const USER_NOT_FOUND_BODY = {
  msg: 'User not found.',
  fields: { email: ['Email not found, please register.'] },
};

test.describe('AUTH · API · Đăng nhập', () => {
  test('BK_AUTH_TC_069 — đăng nhập thành công trả đủ msg, accessToken, exp', { tag: ['@API', '@Smoke'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_069', 'Đăng nhập thành công trả đủ msg, accessToken, exp', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc069', PASSWORD));
    const response = await test.step('Act: Đăng nhập', () => bookApi.login({ email: userA.email, password: PASSWORD }));

    await test.step('Assert: 200, đúng schema, token 3 đoạn base64url', async () => {
      const body = await expectResponse<LoginResponse>(bookApi.recorder, response, 200);
      expectLoginSchema(body);
      expect(body.accessToken).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
    });
  });

  test('BK_AUTH_TC_071 — token trỏ đúng tài khoản, không lẫn giữa A và B', { tag: ['@API', '@Smoke', '@Security'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_071', 'Token của ai trả dữ liệu người đó, không lẫn giữa A và B', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc071a', PASSWORD));
    const userB = await test.step('Arrange: Tạo userB', () => createAccount('tc071b', PASSWORD));

    for (const user of [userA, userB]) {
      await test.step(`Act + Assert: GET /api/me bằng token của ${user.email}`, async () => {
        const token = await bookApi.loginToken(user.email, PASSWORD);
        const info = await expectResponse<{ email: string }>(bookApi.recorder, await bookApi.me(token), 200);
        expect(info.email).toBe(user.email);
      });
    }
  });

  for (const { variant, label, password } of data.tc073_passwords) {
    test(`BK_AUTH_TC_073 (${variant}) — mật khẩu ${label} bị từ chối`, { tag: ['@API', '@Regression'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_073', `Sai mật khẩu bị từ chối, không mở phiên — ${label}`, 'critical');
      const userA = await test.step('Arrange: Tạo userA', () => createAccount(`tc073${variant}`, PASSWORD));
      const response = await test.step('Act: Đăng nhập sai mật khẩu', () => bookApi.login({ email: userA.email, password }));

      await test.step('Assert: 400, đúng body, không set cookie', async () => {
        expect(response.headers()['set-cookie']).toBeUndefined();
        await markApiChanged(response, 'badCredentials');
        expect(await expectResponse(bookApi.recorder, response, 400)).toEqual(INVALID_PASSWORD_BODY);
      });
    });
  }

  for (const { variant, label, deleted } of [
    { variant: 'a', label: 'chưa từng đăng ký', deleted: false },
    { variant: 'b', label: 'tài khoản vừa xoá', deleted: true },
  ]) {
    test(`BK_AUTH_TC_074 (${variant}) — email ${label} bị từ chối`, { tag: ['@API', '@Regression'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_074', `Email chưa đăng ký hoặc tài khoản đã xoá bị từ chối — ${label}`, 'critical');
      const email = await test.step('Arrange: Chuẩn bị email không còn tài khoản', async () => {
        if (!deleted) {
          return TestDataGenerator.email('tc074none');
        }
        const userC = await createAccount('tc074c', PASSWORD);
        expect((await bookApi.deleteUser(userC.token, userC.id)).status()).toBe(200);
        bookApi.recorder.markDeleted(userC.email);
        return userC.email;
      });
      const response = await test.step('Act: Đăng nhập', () => bookApi.login({ email, password: PASSWORD }));

      await test.step('Assert: 404 User not found, không set cookie', async () => {
        expect(response.headers()['set-cookie']).toBeUndefined();
        await markApiChanged(response, 'badCredentials');
        expect(await expectResponse(bookApi.recorder, response, 404)).toEqual(USER_NOT_FOUND_BODY);
      });
    });
  }

  test.describe('không thử lại', () => {
    // Mỗi lần chạy TC_075 có thể là một lần đăng nhập sai vào tài khoản không do suite sở hữu.
    test.describe.configure({ retries: 0 });

    test('BK_AUTH_TC_075 — thiếu email khi đăng nhập bị từ chối với lỗi thiếu field', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({
      bookApi,
    }) => {
      await describeAuthApi('BK_AUTH_TC_075', 'Thiếu email khi đăng nhập bị từ chối với lỗi thiếu field', 'critical');
      const response = await test.step('Act: Đăng nhập chỉ có password', () => bookApi.login({ password: PASSWORD }));

      await test.step('Assert: 422 báo thiếu field email', async () => {
        const error = await expectResponse<ErrorBody>(bookApi.recorder, response, 422);
        expect(error.fields?.email?.join(' ')).toContain("Expected property 'email'");
      });
    });
  });

  test('BK_AUTH_TC_076 — thiếu password khi đăng nhập bị từ chối', { tag: ['@API', '@Regression'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_076', 'Thiếu password khi đăng nhập bị từ chối', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc076', PASSWORD));
    const response = await test.step('Act: Đăng nhập chỉ có email', () => bookApi.login({ email: userA.email }));

    await test.step('Assert: 422 ở fields.password, không set cookie', async () => {
      expect(response.headers()['set-cookie']).toBeUndefined();
      const error = await expectResponse<ErrorBody>(bookApi.recorder, response, 422);
      expect.soft(error.msg).toBe('Invalid data.');
      expect(error.fields?.password?.join(' ')).toContain("Expected property 'password' to be string but found: undefined");
    });
  });

  for (const { variant, label, email } of data.tc077_emails) {
    test(`BK_AUTH_TC_077 (${variant}) — email ${label} bị từ chối`, { tag: ['@API', '@Regression'] }, async ({ bookApi }) => {
      await describeAuthApi('BK_AUTH_TC_077', `Email sai định dạng khi đăng nhập bị từ chối — ${label}`, 'critical');
      const response = await test.step('Act: Đăng nhập bằng email sai định dạng', () =>
        bookApi.login({ email, password: PASSWORD }));

      await test.step('Assert: 422 ở fields.email', async () => {
        const error = await expectResponse<ErrorBody>(bookApi.recorder, response, 422);
        expect(error.fields?.email?.join(' ')).toContain("Property 'email' should be email");
      });
    });
  }

  test('BK_AUTH_TC_078 — cookie refetchToken có đủ cờ bảo mật', { tag: ['@API', '@Security'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_078', 'Cookie refetchToken được set với đủ cờ bảo mật', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc078', PASSWORD));
    const response = await test.step('Act: Đăng nhập', () => bookApi.login({ email: userA.email, password: PASSWORD }));

    await test.step('Assert: đúng một cookie refetchToken, đủ HttpOnly, Secure, SameSite=Strict, Path=/, Max-Age', async () => {
      await expectResponse(bookApi.recorder, response, 200);
      const cookies = setCookies(response, 'refetchToken');
      expect(cookies).toHaveLength(1);
      for (const flag of [/^refetchToken=[^;]+/, /; *HttpOnly/i, /; *Secure/i, /; *SameSite=Strict/i, /; *Path=\/(;|$)/i, /; *Max-Age=/i]) {
        expect(cookies[0].replace(/^(refetchToken=)[^;]+/, '$1x')).toMatch(flag);
      }
    });
  });

  test('BK_AUTH_TC_080 — cookie accessToken có HttpOnly, Secure, SameSite', { tag: ['@API', '@Security', '@KnownBug'] }, async ({
    bookApi,
    createAccount,
  }) => {
    await describeAuthApi('BK_AUTH_TC_080', 'Cookie accessToken có cờ HttpOnly, Secure, SameSite', 'critical');
    const userA = await test.step('Arrange: Tạo userA', () => createAccount('tc080', PASSWORD));
    const response = await test.step('Act: Đăng nhập', () => bookApi.login({ email: userA.email, password: PASSWORD }));

    await test.step('Assert: cookie accessToken đủ 3 cờ', async () => {
      await expectResponse(bookApi.recorder, response, 200);
      const [cookie = ''] = setCookies(response, 'accessToken');
      const attributes = cookie.replace(/^accessToken=[^;]*/, 'accessToken=x');
      test.fail(true, 'F-03: cookie accessToken thiếu HttpOnly, Secure, SameSite — xem docs/bugs/_book-api/auth/api/');
      expect(attributes).toMatch(/; *HttpOnly/i);
      expect(attributes).toMatch(/; *Secure/i);
      expect(attributes).toMatch(/; *SameSite=(Strict|Lax)/i);
    });
  });

  for (const { variant, label, password, repeatA } of data.tc081_passwords as { variant: string; label: string; password: unknown; repeatA?: number }[]) {
    test(`BK_AUTH_TC_081 (${variant}) — password ${label} không vượt được đăng nhập`, { tag: ['@API', '@Security'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_081', `Chuỗi tấn công ở password không vượt được đăng nhập — ${label}`, 'critical');
      const userA = await test.step('Arrange: Tạo userA', () => createAccount(`tc081${variant}`, PASSWORD));
      const response = await test.step('Act: Đăng nhập bằng chuỗi tấn công', () =>
        bookApi.login({ email: userA.email, password: repeatA ? 'A'.repeat(repeatA) : password }));

      await test.step('Assert: không 200, không token, 400 hoặc 422', async () => {
        expect(await response.text(), 'Không trả token hay stack trace').not.toMatch(/accessToken| at .+:\d+/);
        await markApiChanged(response, 'badCredentials');
        expect([400, 422]).toContain(response.status());
        const body = (await response.json()) as ErrorBody;
        expect(body.msg).toBe(response.status() === 400 ? 'Invalid password.' : 'Invalid data.');
      });
    });
  }

  for (const header of [
    { variant: 'a', label: 'không gửi Authorization', value: undefined },
    { variant: 'b', label: 'gửi token rác', value: 'Bearer abc.def.ghi' },
  ]) {
    test(`BK_AUTH_TC_107 (${header.variant}) — đăng nhập công khai khi ${header.label}`, { tag: ['@API', '@Regression'] }, async ({
      bookApi,
      createAccount,
    }) => {
      await describeAuthApi('BK_AUTH_TC_107', `Đăng nhập không phụ thuộc header Authorization — ${header.label}`, 'critical');
      const userA = await test.step('Arrange: Tạo userA', () => createAccount(`tc107${header.variant}`, PASSWORD));
      const response = await test.step('Act: Đăng nhập', () =>
        bookApi.login({ email: userA.email, password: PASSWORD }, header.value ? { Authorization: header.value } : {}));

      await test.step('Assert: 200 và có accessToken', async () => {
        expectLoginSchema(await expectResponse<LoginResponse>(bookApi.recorder, response, 200));
      });
    });
  }
});
