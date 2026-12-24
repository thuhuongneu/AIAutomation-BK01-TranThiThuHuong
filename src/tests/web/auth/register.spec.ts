import { test, expect } from '../../../fixtures/web.fixture';
import { describeAuthWeb } from '../../../utils/auth-web.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';
import { expectToast } from '../../../utils/web-assertions';

const PASSWORD = 'Auto@12345';
const newAccount = (label: string) => ({
  name: TestDataGenerator.name(label),
  email: TestDataGenerator.email(label),
  password: PASSWORD,
  confirmation: PASSWORD,
});

test.describe('AUTH · Web · Đăng ký', () => {
  test('BK_AUTH_TC_144 — đăng ký thành công chỉ với các ô bắt buộc', { tag: ['@Web', '@Smoke', '@CriticalPath'] }, async ({
    page,
    bookApi,
    signUpPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_144', 'Đăng ký thành công chỉ với các ô bắt buộc', 'blocker');
    const account = newAccount('tc144');
    await test.step('Arrange: Mở Sign up', () => signUpPage.navigate());

    await test.step('Act: Điền các ô bắt buộc và bấm Register', async () => {
      await signUpPage.fill(account);
      bookApi.recorder.trackUiAccount(account.email, account.password);
      await signUpPage.submit();
    });

    await test.step('Assert: Toast thành công, chuyển sang Sign in', async () => {
      await expectToast(signUpPage, 'Register successfully.', 'success');
      await expect(page).toHaveURL('/sign-in');
    });
  });

  test('BK_AUTH_TC_146 — tài khoản vừa đăng ký đăng nhập được ngay', { tag: ['@Web', '@Smoke', '@CriticalPath'] }, async ({
    page,
    bookApi,
    signUpPage,
    signInPage,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_146', 'Tài khoản vừa đăng ký đăng nhập được ngay', 'blocker');
    const account = newAccount('tc146');

    await test.step('Act: Đăng ký ở Sign up', async () => {
      await signUpPage.navigate();
      await signUpPage.fill(account);
      bookApi.recorder.trackUiAccount(account.email, account.password);
      await signUpPage.submit();
      await expectToast(signUpPage, 'Register successfully.', 'success');
      await expect(page).toHaveURL('/sign-in');
    });

    await test.step('Act: Đăng nhập tài khoản vừa tạo', () => signInPage.login(account.email, account.password));

    await test.step('Assert: Toast thành công, thẻ chào đúng tên', async () => {
      await expectToast(signInPage, 'Login successfully.', 'success');
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
    });
  });

  const requiredCases = [
    { tcId: 'BK_AUTH_TC_149', field: 'email', title: 'Sign up: bỏ trống Email bị chặn', message: 'Email is required.' },
    { tcId: 'BK_AUTH_TC_150', field: 'password', title: 'Sign up: bỏ trống Password bị chặn', message: 'Password is required.' },
  ] as const;

  for (const { tcId, field, title, message } of requiredCases) {
    test(`${tcId} — ${title}`, { tag: ['@Web', '@Regression'] }, async ({ page, signUpPage }) => {
      await describeAuthWeb(tcId, title, 'critical');
      await test.step('Arrange: Mở Sign up', () => signUpPage.navigate());

      await test.step(`Act: Điền các ô khác, để trống ${field} rồi bấm Register`, async () => {
        await signUpPage.fill({ ...newAccount(tcId), [field]: undefined });
        await signUpPage.submit();
      });

      await test.step('Assert: Ô bỏ trống báo lỗi, vẫn ở Sign up', async () => {
        const input = field === 'email' ? signUpPage.emailInput : signUpPage.passwordInput;
        await expect(input).toHaveAccessibleDescription(message);
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(page).toHaveURL('/sign-up');
      });
    });
  }

  const acceptedNames = [
    { variant: 'a', length: 1 },
    { variant: 'b', length: 190 },
    { variant: 'c', length: 191 },
  ];

  for (const { variant, length } of acceptedNames) {
    test(`BK_AUTH_TC_153 (${variant}) — Name dài ${length} ký tự được chấp nhận`, { tag: ['@Web', '@Regression', '@Boundary'] }, async ({
      createAccount,
      signUpPage,
    }) => {
      await describeAuthWeb('BK_AUTH_TC_153', `Name dài tới 191 ký tự được chấp nhận — ${length} ký tự`, 'critical');
      const existing = await test.step('Arrange: Tạo TK-W và mở Sign up', async () => {
        const created = await createAccount(`tc153${variant}`, PASSWORD);
        await signUpPage.navigate();
        return created;
      });

      await test.step('Act: Dán Name, dùng email đã tồn tại, bấm Register', async () => {
        await signUpPage.fill({ name: 'A'.repeat(length), email: existing.email, password: PASSWORD, confirmation: PASSWORD });
        await signUpPage.submit();
      });

      await test.step('Assert: Form được gửi (email đã tồn tại), ô Name không lỗi', async () => {
        await expectToast(signUpPage, 'Email already exists.', 'error');
        await expect(signUpPage.nameInput).toHaveAttribute('aria-invalid', 'false');
      });
    });
  }

  // Biến thể a · b gắn @KnownBug trong TC (AMB-BK-AUTH-33). Ngày 24-12-2026 web đã chặn từ 192 ký tự
  // nên không đánh test.fail; lỗi tái diễn sẽ làm test đỏ.
  const rejectedNames = [
    { variant: 'a', length: 192, knownBug: true },
    { variant: 'b', length: 250, knownBug: true },
    { variant: 'c', length: 251, knownBug: false },
    { variant: 'd', length: 300, knownBug: false },
  ];

  for (const { variant, length, knownBug } of rejectedNames) {
    const tag = ['@Web', '@Regression', '@Boundary', ...(knownBug ? ['@KnownBug'] : [])];
    test(`BK_AUTH_TC_154 (${variant}) — Name dài ${length} ký tự bị chặn, ô không tự cắt`, { tag }, async ({ page, signUpPage }) => {
      await describeAuthWeb('BK_AUTH_TC_154', `Name dài hơn 191 ký tự bị chặn — ${length} ký tự`, 'critical');
      const registerRequests: string[] = [];
      page.on('request', (request) => {
        if (request.url().endsWith('/api/register')) registerRequests.push(request.method());
      });
      await test.step('Arrange: Mở Sign up', () => signUpPage.navigate());

      await test.step('Act: Dán Name rồi bấm Register', async () => {
        await signUpPage.fill({ name: 'A'.repeat(length) });
        await signUpPage.submit();
        // Lỗi của ô Email (đang trống) hiện ra = lượt kiểm tra phía trang đã chạy xong.
        await expect(signUpPage.emailInput).toHaveAttribute('aria-invalid', 'true');
      });

      await test.step('Assert: Ô giữ đủ ký tự, không gửi request, có lỗi độ dài', async () => {
        await expect(signUpPage.nameInput).toHaveValue('A'.repeat(length));
        expect(registerRequests, 'Không được gửi POST /api/register').toEqual([]);
        await expect(signUpPage.nameInput).toHaveAttribute('aria-invalid', 'true');
      });
    });
  }

  const duplicateCases = [
    { tcId: 'BK_AUTH_TC_157', title: 'Đăng ký trùng email bị từ chối, lỗi ở ô và thông báo nổi', upperCase: false },
    { tcId: 'BK_AUTH_TC_158', title: 'Email trùng viết hoa toàn bộ vẫn bị coi là trùng', upperCase: true },
  ];

  for (const { tcId, title, upperCase } of duplicateCases) {
    test(`${tcId} — ${title}`, { tag: ['@Web', '@Regression'] }, async ({ page, createAccount, signUpPage }) => {
      await describeAuthWeb(tcId, title, 'critical');
      const existing = await test.step('Arrange: Tạo TK-W và mở Sign up', async () => {
        const created = await createAccount(tcId, PASSWORD);
        await signUpPage.navigate();
        return created;
      });
      const form = {
        name: 'Auto Web Dup',
        email: upperCase ? existing.email.toUpperCase() : existing.email,
        password: PASSWORD,
        confirmation: PASSWORD,
      };

      await test.step('Act: Đăng ký bằng email đã tồn tại', async () => {
        await signUpPage.fill(form);
        await signUpPage.submit();
      });

      await test.step('Assert: Báo trùng ở toast và dưới ô Email, giữ nguyên dữ liệu', async () => {
        await expectToast(signUpPage, 'Email already exists.', 'error');
        await expect(signUpPage.emailInput).toHaveAccessibleDescription('Email already exists.');
        await expect(page).toHaveURL('/sign-up');
        await expect(signUpPage.nameInput).toHaveValue(form.name);
        await expect(signUpPage.emailInput).toHaveValue(form.email);
        await expect(signUpPage.passwordInput).toHaveValue(form.password);
        await expect(signUpPage.confirmationInput).toHaveValue(form.confirmation);
      });
    });
  }

  test('BK_AUTH_TC_171 — đăng ký, đăng nhập, đăng xuất rồi đăng nhập lại', { tag: ['@Web', '@Regression', '@CriticalPath'] }, async ({
    page,
    bookApi,
    signUpPage,
    signInPage,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_171', 'Luồng trọn vẹn: đăng ký, đăng nhập, đăng xuất, đăng nhập lại', 'critical');
    const account = newAccount('tc171');

    await test.step('Act: Đăng ký', async () => {
      await signUpPage.navigate();
      await signUpPage.fill(account);
      bookApi.recorder.trackUiAccount(account.email, account.password);
      await signUpPage.submit();
      await expectToast(signUpPage, 'Register successfully.', 'success');
      await expect(page).toHaveURL('/sign-in');
    });

    await test.step('Act: Đăng nhập', async () => {
      await signInPage.login(account.email, account.password);
      await expectToast(signInPage, 'Login successfully.', 'success');
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
    });

    await test.step('Act: Đăng xuất', async () => {
      await dashboardPage.logout();
      await expectToast(signInPage, 'Logout successfully.', 'success');
      await expect(page).toHaveURL('/sign-in');
      await expect(signInPage.emailInput).toHaveValue('');
      await expect(signInPage.passwordInput).toHaveValue('');
    });

    await test.step('Act: Đăng nhập lại', () => signInPage.login(account.email, account.password));

    await test.step('Assert: Vào Dashboard, thẻ chào đúng tên', async () => {
      await expectToast(signInPage, 'Login successfully.', 'success');
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
    });
  });
});
