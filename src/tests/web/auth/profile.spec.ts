import { test, expect } from '../../../fixtures/web.fixture';
import { describeAuthWeb } from '../../../utils/auth-web.meta';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';
import { markUiChanged } from '../../../utils/ui-changes';
import { expectToast } from '../../../utils/web-assertions';

const PASSWORD = 'Auto@12345';
const NEW_PASSWORD = 'Moi@67890';
const FULL = { phone: '0912345678', division: 'Cao Bằng', ward: 'Phường Thục Phán', address: '123 Auto Street' };
/** Dòng định dạng ảnh quan sát ngày 24-12-2026: không còn `.svg` như Expected của TC_172. */
const NEW_UPLOAD_HINT = /\*\.bmp(?!\*\.svg)/;

test.describe('AUTH · Web · Hồ sơ', () => {
  test('BK_AUTH_TC_172 — My Profile hiển thị đủ thành phần và điền sẵn dữ liệu', { tag: ['@Web', '@Smoke'] }, async ({
    bookApi,
    signUpPage,
    signInPage,
    dashboardPage,
    profilePage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_172', 'My Profile hiển thị đủ thành phần và điền sẵn dữ liệu của tài khoản', 'critical');
    const account = { name: TestDataGenerator.name('tc172'), email: TestDataGenerator.email('tc172') };

    await test.step('Arrange: Đăng ký đầy đủ thông tin rồi đăng nhập', async () => {
      await signUpPage.navigate();
      await signUpPage.fill({ ...account, password: PASSWORD, confirmation: PASSWORD });
      await signUpPage.phoneInput.fill(FULL.phone);
      await signUpPage.fillAddress(FULL.division, FULL.ward, FULL.address);
      bookApi.recorder.trackUiAccount(account.email, PASSWORD);
      await signUpPage.submit();
      await expectToast(signUpPage, 'Register successfully.', 'success');
      await signInPage.login(account.email, PASSWORD);
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
    });

    await test.step('Act: Avatar → Profile', () => dashboardPage.openProfile());

    await test.step('Assert: Bảng kiểm 6 mục của My Profile', async () => {
      await expect(profilePage.heading).toBeVisible();
      await expect(profilePage.userMenuItem).toHaveAttribute('data-active', 'true');
      await expect(profilePage.userManagementLink).toBeVisible();
      await expect(profilePage.main).toContainText('Change my profile');
      await expect(profilePage.main).toContainText('Infomation');
      await expect(profilePage.main).toContainText('Upload photo');
      await expect(profilePage.main).toContainText('max size of 3.0 MB');
      await expect(profilePage.nameInput).toHaveValue(account.name);
      await expect(profilePage.phoneInput).toHaveValue(FULL.phone);
      await expect(profilePage.divisionInput).toHaveValue(new RegExp(FULL.division));
      await expect(profilePage.wardInput).toHaveValue(new RegExp(FULL.ward));
      await expect(profilePage.addressInput).toHaveValue(FULL.address);
      await expect(profilePage.emailInput).toHaveValue(account.email);
      await expect(profilePage.emailInput).toBeEditable();
      for (const input of [profilePage.oldPasswordInput, profilePage.passwordInput, profilePage.confirmationInput]) {
        await expect(input).toHaveValue('');
      }
      await expect(profilePage.showPasswordButtons).toHaveCount(3);
      await expect(profilePage.resetButton).toBeVisible();
      await expect(profilePage.saveButton).toBeVisible();
      const text = await profilePage.main.innerText();
      markUiChanged(NEW_UPLOAD_HINT.test(text));
      expect(text, 'Dòng định dạng ảnh').toContain('Allowed *.jpeg,.jpg*.png*.gif*.webp*.bmp*.svg');
    });
  });

  test('BK_AUTH_TC_174 — cập nhật tên hồ sơ thành công', { tag: ['@Web', '@Smoke', '@CriticalPath'] }, async ({
    page,
    signedIn,
    dashboardPage,
    profilePage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_174', 'Cập nhật tên hồ sơ thành công', 'blocker');
    const account = await test.step('Arrange: Đăng nhập, mở My Profile', async () => {
      const created = await signedIn('tc174', PASSWORD);
      await dashboardPage.openProfile();
      await expect(profilePage.nameInput).toHaveValue(created.name);
      return created;
    });
    const newName = `${account.name} P`;

    const request = await test.step('Act: Sửa Name rồi Save Profile', async () => {
      await profilePage.fillName(newName);
      const waiting = page.waitForResponse((r) => r.url().endsWith('/api/profile') && r.request().method() === 'PATCH');
      await profilePage.save();
      const response = await waiting;
      expect(response.ok(), 'PATCH /api/profile').toBe(true);
      return response.request();
    });

    await test.step('Assert: Toast, tên mới, nút mờ, body đủ 7 khoá', async () => {
      await expectToast(profilePage, 'Updated profile successfully.', 'success');
      await expect(profilePage.heading).toBeVisible();
      await expect(profilePage.nameInput).toHaveValue(newName);
      await expect(profilePage.resetButton).toBeDisabled();
      await expect(profilePage.saveButton).toBeDisabled();
      const keys = Object.keys(request.postDataJSON() as object).sort();
      markUiChanged(keys.join() === 'address,avatarUrl,email,name,phone');
      expect(keys, 'Khoá trong body PATCH /api/profile').toEqual(
        ['address', 'avatarUrl', 'email', 'name', 'password', 'password_old', 'phone'],
      );
    });
  });

  test('BK_AUTH_TC_175 — tên mới hiện ở Dashboard và giữ khi mở lại hồ sơ', { tag: ['@Web', '@Smoke'] }, async ({
    signedIn,
    dashboardPage,
    profilePage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_175', 'Tên mới hiển thị ở Dashboard và giữ khi mở lại hồ sơ', 'critical');
    const newName = await test.step('Arrange: Đăng nhập và đổi tên hồ sơ', async () => {
      const account = await signedIn('tc175', PASSWORD);
      await dashboardPage.openProfile();
      await expect(profilePage.nameInput).toHaveValue(account.name);
      await profilePage.fillName(`${account.name} P`);
      await profilePage.save();
      await expectToast(profilePage, 'Updated profile successfully.', 'success');
      return `${account.name} P`;
    });

    await test.step('Act: Bấm mục Dashboard', () => dashboardPage.openDashboard());

    await test.step('Assert: Thẻ chào và ô Name là tên mới', async () => {
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${newName}`);
      await dashboardPage.openProfile();
      await expect(profilePage.nameInput).toHaveValue(newName);
    });
  });

  // TC_176 gắn @KnownBug (AMB-BK-AUTH-29). Ngày 24-12-2026 không còn tái hiện nên không đánh test.fail.
  const directVariants = [
    { variant: 'a', label: 'gõ thẳng URL', reload: false },
    { variant: 'b', label: 'nhấn F5', reload: true },
  ];

  for (const { variant, label, reload } of directVariants) {
    test(`BK_AUTH_TC_176 (${variant}) — ${label} My Profile khi đã đăng nhập`, { tag: ['@Web', '@Regression', '@KnownBug'] }, async ({
      page,
      signedIn,
      dashboardPage,
      profilePage,
    }) => {
      await describeAuthWeb('BK_AUTH_TC_176', `Mở thẳng / tải lại URL My Profile vẫn hiển thị My Profile — ${label}`, 'normal');
      const account = await test.step('Arrange: Đăng nhập TK-W', () => signedIn(`tc176${variant}`, PASSWORD));

      await test.step(`Act: ${label}`, async () => {
        if (!reload) {
          await profilePage.navigate();
          return;
        }
        await dashboardPage.openProfile();
        await expect(profilePage.nameInput).toHaveValue(account.name);
        await page.reload();
      });

      await test.step('Assert: Trang My Profile hiển thị, dữ liệu điền sẵn, phiên còn', async () => {
        await expect(profilePage.heading).toBeVisible();
        await expect(profilePage.nameInput).toHaveValue(account.name);
        await dashboardPage.navigate();
        await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
      });
    });
  }

  test('BK_AUTH_TC_180 — muốn đổi mật khẩu phải nhập Old Password', { tag: ['@Web', '@Regression', '@Security'] }, async ({
    signedIn,
    dashboardPage,
    profilePage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_180', 'Muốn đổi mật khẩu phải nhập Old Password', 'critical');
    await test.step('Arrange: Đăng nhập, mở My Profile', async () => {
      const account = await signedIn('tc180', PASSWORD);
      await dashboardPage.openProfile();
      await expect(profilePage.nameInput).toHaveValue(account.name);
    });

    await test.step('Act: Bỏ trống Old Password, nhập mật khẩu mới, Save', async () => {
      await profilePage.fillPasswords(NEW_PASSWORD);
      await profilePage.save();
    });

    await test.step('Assert: Lỗi bắt buộc ở Old Password, không có toast', async () => {
      await expect(profilePage.oldPasswordInput).toHaveAccessibleDescription('Old Password is required.');
      await expect(profilePage.oldPasswordInput).toHaveAttribute('aria-invalid', 'true');
      await expect(profilePage.oldPasswordLabel).toHaveText(/^Old Password\s*\*$/);
      await expect(profilePage.toast('Updated profile successfully.')).toHaveCount(0);
      await expect(profilePage.toast('Invalid data.')).toHaveCount(0);
    });
  });

  test('BK_AUTH_TC_182 — Old Password sai thì không đổi được mật khẩu', { tag: ['@Web', '@Regression', '@Security'] }, async ({
    page,
    signedIn,
    signInPage,
    dashboardPage,
    profilePage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_182', 'Old Password sai thì không đổi được mật khẩu', 'critical');
    const account = await test.step('Arrange: Đăng nhập TK-P2, mở My Profile', async () => {
      const created = await signedIn('tc182', PASSWORD);
      await dashboardPage.openProfile();
      await expect(profilePage.nameInput).toHaveValue(created.name);
      return created;
    });

    await test.step('Act: Nhập Old Password sai rồi Save', async () => {
      await profilePage.fillPasswords(NEW_PASSWORD, 'Sai@00000');
      await profilePage.save();
    });

    const message = await test.step('Assert: Báo lỗi màu đỏ, vẫn ở My Profile', async () => {
      const toast = profilePage.anyToast.first();
      await expect(toast.locator('svg').first()).toHaveCSS('color', 'rgb(201, 48, 44)');
      await expect(page).toHaveURL('/user-management/my-profile');
      return (await toast.innerText()).trim();
    });

    await test.step('Assert: Mật khẩu cũ còn dùng được, câu báo đúng Expected', async () => {
      await dashboardPage.logout();
      // Đăng xuất từ trang cần đăng nhập, URL có lúc kèm ?redirect=; mở lại Sign in để đăng nhập về Dashboard.
      await expect(page).toHaveURL(/\/sign-in/);
      await signInPage.navigate();
      await signInPage.login(account.email, PASSWORD);
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
      markUiChanged(message === 'Old password is incorrect.');
      expect(message, 'Câu báo khi Old Password sai').toBe('Invalid data.');
    });
  });

  test('BK_AUTH_TC_184 — đổi mật khẩu thành công thì tự đăng xuất', { tag: ['@Web', '@Regression', '@CriticalPath', '@Security'] }, async ({
    page,
    bookApi,
    signedIn,
    signInPage,
    dashboardPage,
    profilePage,
  }) => {
    await describeAuthWeb('BK_AUTH_TC_184', 'Đổi mật khẩu thành công thì tự đăng xuất', 'blocker');
    await test.step('Arrange: Đăng nhập TK-P, mở My Profile', async () => {
      const account = await signedIn('tc184', PASSWORD);
      bookApi.recorder.addPassword(account.email, NEW_PASSWORD);
      await dashboardPage.openProfile();
      await expect(profilePage.nameInput).toHaveValue(account.name);
    });
    const calls: string[] = [];
    page.on('response', (response) => {
      const path = new URL(response.url()).pathname;
      if (path === '/api/profile' || path === '/api/logout') calls.push(`${response.request().method()} ${path} ${response.status()}`);
    });

    await test.step('Act: Đổi mật khẩu', async () => {
      await profilePage.fillPasswords(NEW_PASSWORD, PASSWORD);
      await profilePage.save();
    });

    await test.step('Assert: Về Sign in, toast, hai ô trống, PATCH rồi DELETE logout', async () => {
      await expectToast(signInPage, 'Please login first', 'error');
      await expect(page).toHaveURL(/\/sign-in/);
      await expect(signInPage.emailInput).toHaveValue('');
      await expect(signInPage.passwordInput).toHaveValue('');
      markUiChanged(calls.join() === 'PATCH /api/profile 200');
      expect(calls).toEqual(['PATCH /api/profile 200', 'DELETE /api/logout 200']);
    });
  });

  const afterChange = [
    { tcId: 'BK_AUTH_TC_185', title: 'Sau khi đổi, mật khẩu cũ bị từ chối', useNew: false },
    { tcId: 'BK_AUTH_TC_186', title: 'Sau khi đổi, mật khẩu mới đăng nhập được', useNew: true },
  ];

  for (const { tcId, title, useNew } of afterChange) {
    test(`${tcId} — ${title}`, { tag: ['@Web', '@Regression'] }, async ({
      page,
      bookApi,
      signedIn,
      signInPage,
      dashboardPage,
      profilePage,
    }) => {
      await describeAuthWeb(tcId, title, 'critical');
      const account = await test.step('Arrange: Đổi mật khẩu TK-P trên My Profile', async () => {
        const created = await signedIn(tcId, PASSWORD);
        bookApi.recorder.addPassword(created.email, NEW_PASSWORD);
        await dashboardPage.openProfile();
        await expect(profilePage.nameInput).toHaveValue(created.name);
        await profilePage.fillPasswords(NEW_PASSWORD, PASSWORD);
        await profilePage.save();
        await expect(page).toHaveURL(/\/sign-in/);
        return created;
      });

      await test.step(`Act: Mở Sign in, đăng nhập bằng mật khẩu ${useNew ? 'mới' : 'cũ'}`, async () => {
        // Sau khi tự đăng xuất, URL còn ?redirect= về My Profile; mở lại /sign-in để Expected "vào Dashboard" áp dụng được.
        await signInPage.navigate();
        await signInPage.login(account.email, useNew ? NEW_PASSWORD : PASSWORD);
      });

      await test.step('Assert: Kết quả đăng nhập đúng Expected', async () => {
        if (useNew) {
          await expectToast(signInPage, 'Login successfully.', 'success');
          await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
          return;
        }
        await expect(page).toHaveURL(/\/sign-in/);
        const changed = signInPage.toast('Invalid email or password.');
        await expect(changed.or(signInPage.toast('Invalid password.'))).toBeVisible();
        markUiChanged(await changed.isVisible());
        await expectToast(signInPage, 'Invalid password.', 'error');
      });
    });
  }

  test('BK_AUTH_TC_188 — đổi Email hồ sơ sang email của tài khoản khác bị từ chối', {
    tag: ['@Web', '@Regression', '@Security', '@NeedsVerify'],
  }, async ({ createAccount, signedIn, dashboardPage, profilePage }) => {
    await describeAuthWeb('BK_AUTH_TC_188', 'Đổi Email hồ sơ sang email của tài khoản khác bị từ chối', 'critical');
    const { other, account } = await test.step('Arrange: Tạo TK-W2, đăng nhập TK-W, mở My Profile', async () => {
      const second = await createAccount('tc188_w2', PASSWORD);
      const first = await signedIn('tc188', PASSWORD);
      await dashboardPage.openProfile();
      await expect(profilePage.nameInput).toHaveValue(first.name);
      return { other: second, account: first };
    });

    await test.step('Act: Sửa Email thành email TK-W2 rồi Save', async () => {
      await profilePage.fillEmail(other.email);
      await profilePage.save();
    });

    const message = await test.step('Assert: Có thông báo lỗi, vẫn ở My Profile', async () => {
      const toast = profilePage.anyToast.first();
      await expect(toast.locator('svg').first()).toHaveCSS('color', 'rgb(201, 48, 44)');
      await expect(profilePage.heading).toBeVisible();
      return (await toast.innerText()).trim();
    });

    await test.step('Assert: Email tài khoản không đổi, câu báo đúng Expected', async () => {
      await dashboardPage.openDashboard();
      await dashboardPage.openAccountMenu();
      await expect(dashboardPage.accountEmail(account.email)).toBeVisible();
      markUiChanged(message === 'Email is already in use.');
      expect(message, 'Câu báo khi email trùng').toBe('Email already exists.');
    });
  });
});
