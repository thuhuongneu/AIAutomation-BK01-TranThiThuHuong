import { DashboardPage } from '../pages/DashboardPage';
import { ProfilePage } from '../pages/ProfilePage';
import { SignInPage } from '../pages/SignInPage';
import { SignUpPage } from '../pages/SignUpPage';
import { test as base, expect, type TempAccount } from './base.fixture';

interface WebFixtures {
  autoScreenshot: void;
  signInPage: SignInPage;
  dashboardPage: DashboardPage;
  signUpPage: SignUpPage;
  profilePage: ProfilePage;
  /** Tạo tài khoản tạm qua API rồi đăng nhập trên giao diện (trạng thái W1). */
  signedIn: (label: string, password?: string) => Promise<TempAccount>;
}

/**
 * Fixture Web: chụp ảnh trạng thái cuối cho MỌI test (PASS lẫn FAIL) trong teardown,
 * theo reporting_rules.md mục 3.
 */
export const test = base.extend<WebFixtures>({
  autoScreenshot: [
    async ({ page }, use, testInfo) => {
      await use();
      const failed = testInfo.status !== testInfo.expectedStatus;
      const name = failed ? 'trang_thai_khi_that_bai' : 'trang_thai_cuoi_cua_test';
      if (!page.isClosed()) {
        await testInfo.attach(name, { body: await page.screenshot(), contentType: 'image/png' });
      }
    },
    { auto: true },
  ],

  signInPage: async ({ page }, use) => {
    await use(new SignInPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  signUpPage: async ({ page }, use) => {
    await use(new SignUpPage(page));
  },

  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },

  signedIn: async ({ createAccount, signInPage, dashboardPage }, use) => {
    await use(async (label, password) => {
      const account = await createAccount(label, password);
      await signInPage.navigate();
      await signInPage.login(account.email, account.password);
      await expect(dashboardPage.welcomeHeading).toHaveText(`Welcome ${account.name}`);
      return account;
    });
  },
});

export { expect } from './base.fixture';
