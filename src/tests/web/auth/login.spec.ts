import { test, expect } from '../../../fixtures/web.fixture';
import { env } from '../../../utils/env.config';
import { describeAuthWeb } from '../../../utils/auth-web.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';
import { markUiChanged } from '../../../utils/ui-changes';
import { expectToast } from '../../../utils/web-assertions';

const PASSWORD = 'Auto@12345';
const PROTECTED_PATH = '/book-management/handle?name=Create-new-book';
/** Menu trái và đoạn chào quan sát được ngày 24-12-2026 (khác Expected của TC_112 / TC_113). */
const NEW_MENU = ['Dashboard', 'User', 'Book', 'Category', 'Promotion'];
const NEW_GREETING = 'You can manage users, books, categories and promotions';
/** Khoá giỏ hàng của tính năng mới, còn lại sau đăng xuất (không chứa token). */
const CART_KEY = 'book-anhtester:cart';
const BAD_CREDENTIALS = 'Invalid email or password.';

test.describe('AUTH · Web · Đăng nhập', () => {
  test('BK_AUTH_TC_112 — đăng nhập đúng email và mật khẩu vào được Dashboard', { tag: ['@Web', '@Smoke', '@CriticalPath'] }, async ({
    page,
    createAccount,
    signInPage,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_112', 'Đăng nhập đúng email và mật khẩu thì vào được Dashboard', 'blocker');
    const account = await test.step('Arrange: Tạo TK-W và mở Sign in', async () => {
      const created = await createAccount('tc112', PASSWORD);
      await signInPage.navigate();
      return created;
    });

    await test.step('Act: Đăng nhập', () => signInPage.login(account.email, account.password));

    await test.step('Assert: Toast thành công, vào Dashboard, menu trái đúng', async () => {
      await expectToast(signInPage, 'Login successfully.', 'success');
      await expect(page).toHaveURL('/');
      await expect(dashboardPage.dashboardMenuItem).toHaveAttribute('data-active', 'true');
      await expect(dashboardPage.welcomeHeading).toBeVisible();
      const menu = await dashboardPage.sidebarLinks.allInnerTexts();
      const labels = menu.map((text) => text.trim()).filter((text) => text !== '');
      markUiChanged(labels.join('|') === NEW_MENU.join('|'));
      expect(labels, 'Menu trái').toEqual(['Dashboard', 'User', 'Book', 'Promotion', 'File', 'Database']);
    });
  });

  test('BK_AUTH_TC_113 — Dashboard chào đúng tên, avatar mang chữ cái đầu', { tag: ['@Web', '@Smoke'] }, async ({
    signedIn,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_113', 'Sau đăng nhập, Dashboard chào đúng tên và avatar mang chữ cái đầu', 'critical');
    const account = await test.step('Arrange: Đăng nhập TK-W', () => signedIn('tc113', PASSWORD));

    await test.step('Assert: Thẻ chào, không còn thẻ khách, avatar chữ cái đầu', async () => {
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
      await expect(dashboardPage.guestCard).toHaveCount(0);
      await expect(dashboardPage.accountButton).toHaveText(account.name.charAt(0).toUpperCase());
      const greeting = await dashboardPage.welcomeDescription.innerText();
      markUiChanged(greeting.startsWith(NEW_GREETING));
      expect(greeting, 'Đoạn mô tả dưới lời chào').toMatch(/^Bạn có thể quản lý thêm xóa sửa người dùng/);
    });
  });

  test('BK_AUTH_TC_115 — đăng xuất đưa về Sign in, hai ô trống', { tag: ['@Web', '@Smoke', '@CriticalPath'] }, async ({
    page,
    signedIn,
    signInPage,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_115', 'Đăng xuất đưa về Sign in, có thông báo và hai ô trống', 'blocker');
    await test.step('Arrange: Đăng nhập TK-W, mở trang Book', async () => {
      await signedIn('tc115', PASSWORD);
      // Lỗi app: tải danh mục xong thì trang Book gọi lại GET /api/book vô hạn (BUG_book_1798613600_TC115).
      // TC này không kiểm danh mục, chặn request đó để không dội server dùng chung.
      await page.route('**/api/category-book*', (route) => route.abort());
      // Chờ trang tải xong: Logout khi trang còn đang tải thì request DELETE /api/logout có thể bị huỷ.
      // Chờ danh sách sách hiện ra, không dùng networkidle vì trang Book có lúc gọi lại API không ngừng.
      await page.goto('/book-management');
      await expect(dashboardPage.loadedBookList, 'Danh sách sách đã tải').toBeVisible({ timeout: 20_000 });
    });

    const logoutResponse = await test.step('Act: Avatar → Logout', async () => {
      const waiting = page.waitForResponse((r) => r.url().endsWith('/api/logout') && r.request().method() === 'DELETE');
      await dashboardPage.logout();
      return waiting;
    });

    await test.step('Assert: Toast, URL Sign in, hai ô trống, DELETE /api/logout thành công', async () => {
      await expectToast(signInPage, 'Logout successfully.', 'success');
      await expect(page).toHaveURL('/sign-in');
      await expect(signInPage.emailInput).toHaveValue('');
      await expect(signInPage.passwordInput).toHaveValue('');
      expect(logoutResponse.ok(), 'DELETE /api/logout').toBe(true);
    });
  });

  const requiredCases = [
    { tcId: 'BK_AUTH_TC_116', field: 'Email', title: 'Bỏ trống Email thì bị chặn ngay trên trang', message: 'Email is required.' },
    { tcId: 'BK_AUTH_TC_117', field: 'Password', title: 'Bỏ trống Password thì bị chặn ngay trên trang', message: 'Password is required.' },
  ] as const;

  for (const { tcId, field, title, message } of requiredCases) {
    test(`${tcId} — ${title}`, { tag: ['@Web', '@Regression'] }, async ({ page, signInPage }) => {
      await describeAuthWeb(tcId, title, 'critical');
      const emailEmpty = field === 'Email';
      const empty = emailEmpty ? signInPage.emailInput : signInPage.passwordInput;
      const filled = emailEmpty ? signInPage.passwordInput : signInPage.emailInput;
      await test.step('Arrange: Mở Sign in', () => signInPage.navigate());

      await test.step(`Act: Để trống ${field} rồi bấm Login account`, async () => {
        await signInPage.fill(emailEmpty ? '' : TestDataGenerator.email('tc117'), emailEmpty ? PASSWORD : '');
        await signInPage.submit();
      });

      await test.step('Assert: Chỉ ô bỏ trống báo lỗi, vẫn ở Sign in, không có toast', async () => {
        await expect(empty).toHaveAttribute('aria-invalid', 'true');
        await expect(empty).toHaveAccessibleDescription(message);
        await expect(filled).toHaveAttribute('aria-invalid', 'false');
        await expect(page).toHaveURL('/sign-in');
        await expect(signInPage.anyToast).toHaveCount(0);
      });
    });
  }

  const wrongPasswords = [
    { variant: 'a', label: 'sai hẳn', password: 'Wrong@123' },
    { variant: 'b', label: 'khác hoa thường', password: 'auto@12345' },
    { variant: 'c', label: 'thừa khoảng trắng cuối', password: 'Auto@12345 ' },
  ];

  for (const { variant, label, password } of wrongPasswords) {
    test(`BK_AUTH_TC_122 (${variant}) — mật khẩu ${label} bị từ chối`, { tag: ['@Web', '@Regression', '@NeedsVerify'] }, async ({
      page,
      createAccount,
      signInPage,
    }) => {
      await describeAuthWeb('BK_AUTH_TC_122', `Sai mật khẩu bị từ chối với thông báo riêng — ${label}`, 'critical');
      const account = await test.step('Arrange: Tạo TK-W và mở Sign in', async () => {
        const created = await createAccount(`tc122${variant}`, PASSWORD);
        await signInPage.navigate();
        return created;
      });

      await test.step('Act: Đăng nhập bằng mật khẩu sai', () => signInPage.login(account.email, password));

      await test.step('Assert: Toast lỗi, vẫn ở Sign in, không có lỗi dưới ô', async () => {
        await expect(signInPage.anyToast.first()).toBeVisible();
        await expect(page).toHaveURL('/sign-in');
        await expect(signInPage.invalidPasswordText).toHaveCount(0);
        markUiChanged((await signInPage.toast(BAD_CREDENTIALS).count()) > 0);
        await expectToast(signInPage, 'Invalid password.', 'error');
      });
    });
  }

  test('BK_AUTH_TC_123 — email chưa đăng ký bị từ chối', { tag: ['@Web', '@Regression'] }, async ({ page, signInPage }) => {
    await describeAuthWeb('BK_AUTH_TC_123', 'Email chưa đăng ký bị từ chối', 'critical');
    await test.step('Arrange: Mở Sign in', () => signInPage.navigate());

    await test.step('Act: Đăng nhập bằng email chưa đăng ký', () =>
      signInPage.login(TestDataGenerator.email('tc123_notfound'), 'Wrong@123'));

    await test.step('Assert: Toast User not found, vẫn ở Sign in', async () => {
      await expect(signInPage.anyToast.first()).toBeVisible();
      await expect(page).toHaveURL('/sign-in');
      markUiChanged((await signInPage.toast(BAD_CREDENTIALS).count()) > 0);
      await expectToast(signInPage, 'User not found.', 'error');
    });
  });

  test('BK_AUTH_TC_130 — khách mở thẳng URL cần đăng nhập bị đưa về Sign in', { tag: ['@Web', '@Smoke', '@Security'] }, async ({
    page,
    signInPage,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_130', 'Khách mở thẳng URL trang cần đăng nhập bị đưa về Sign in', 'blocker');
    await test.step('Act: Khách mở URL tạo sách', () => page.goto(PROTECTED_PATH));

    await test.step('Assert: Về Sign in kèm redirect, toast, không thấy form', async () => {
      await expectToast(signInPage, 'Please login first', 'error');
      await expect(page).toHaveURL(/\/sign-in\?redirect=/);
      expect(decodeURIComponent(new URL(page.url()).search)).toBe('?redirect=/book-management/handle');
      await expect(dashboardPage.createBookHeading).toHaveCount(0);
    });
  });

  test('BK_AUTH_TC_131 — đăng nhập từ Sign in có redirect quay về đúng URL gốc', { tag: ['@Web', '@Regression', '@KnownBug'] }, async ({
    page,
    createAccount,
    signInPage,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_131', 'Đăng nhập từ Sign in có redirect quay về đúng URL gốc, giữ cả query', 'normal');
    const account = await test.step('Arrange: Tạo TK-W, khách mở URL tạo sách', async () => {
      const created = await createAccount('tc131', PASSWORD);
      await page.goto(PROTECTED_PATH);
      await expect(page).toHaveURL(/\/sign-in\?redirect=/);
      return created;
    });

    await test.step('Act: Đăng nhập', () => signInPage.login(account.email, account.password));

    await test.step('Assert: Trang Create a new book, đúng URL gốc', async () => {
      await expect(dashboardPage.createBookHeading).toBeVisible();
      test.fail(true, 'Lỗi đã biết AMB-BK-AUTH-25: redirect mất query');
      await expect(page).toHaveURL(PROTECTED_PATH);
    });
  });

  test('BK_AUTH_TC_134 — tài khoản bị khoá không đăng nhập được', { tag: ['@Web', '@Regression', '@Security'] }, async ({
    page,
    signInPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_134', 'Tài khoản bị khoá không đăng nhập được dù mật khẩu đúng', 'blocker');
    await test.step('Arrange: Mở Sign in', () => signInPage.navigate());

    await test.step('Act: Đăng nhập tài khoản bị khoá bằng mật khẩu đúng', () =>
      signInPage.login(env.lockedUser().email, env.lockedUser().password));

    await test.step('Assert: Toast bị khoá, vẫn ở Sign in', async () => {
      await expectToast(signInPage, 'User account is disabled.', 'error');
      await expect(page).toHaveURL('/sign-in');
    });
  });

  test('BK_AUTH_TC_137 — sau đăng xuất trình duyệt không còn phiên', { tag: ['@Web', '@Regression', '@Security'] }, async ({
    page,
    context,
    signedIn,
    signInPage,
    dashboardPage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_137', 'Sau đăng xuất, mở lại trang cần đăng nhập bị chặn', 'blocker');
    const storageKeys = () => page.evaluate(() => Object.keys(localStorage));
    const tokenCookies = async () => (await context.cookies()).filter((c) => c.name === 'accessToken').length;

    await test.step('Arrange: Đăng nhập TK-W, có token lưu ở trình duyệt', async () => {
      await signedIn('tc137', PASSWORD);
      expect(await storageKeys()).toContain('accessToken');
      expect(await tokenCookies()).toBe(1);
    });

    await test.step('Act: Logout rồi mở lại URL cần đăng nhập', async () => {
      await dashboardPage.logout();
      await expectToast(signInPage, 'Logout successfully.', 'success');
      await expect(page).toHaveURL('/sign-in');
      await page.goto(PROTECTED_PATH);
    });

    await test.step('Assert: Bị chặn, không còn phiên', async () => {
      await expectToast(signInPage, 'Please login first', 'error');
      await expect(page).toHaveURL(/\/sign-in/);
      expect(await tokenCookies(), 'cookie accessToken').toBe(0);
      await page.goto('/user-management');
      await expect(dashboardPage.userManagementHeading).toBeVisible();
      await expect(dashboardPage.newUserButton).toHaveCount(0);
      await expect(dashboardPage.accountButton).toHaveText('');
      const keys = await storageKeys();
      markUiChanged(keys.join('|') === CART_KEY);
      expect(keys, 'Local Storage').toEqual([]);
    });
  });
});
