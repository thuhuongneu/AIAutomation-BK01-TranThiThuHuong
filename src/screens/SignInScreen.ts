import { AppScreen } from './AppScreen';

export class SignInScreen extends AppScreen {
  private get emailInput() {
    return this.byResourceId('sign-in-email');
  }

  private get passwordInput() {
    return this.byResourceId('sign-in-password');
  }

  private get submitButton() {
    return this.byResourceId('sign-in-submit');
  }

  /** Từ Dashboard khách: mở Sign in, đăng nhập, chờ rời màn đăng nhập. */
  async login(email: string, password: string): Promise<void> {
    await this.waitForGuestHome();
    await this.tap(this.guestCard, 'thẻ Book management sign in');
    await this.type(this.emailInput, email, 'email');
    await this.type(this.passwordInput, password, 'mật khẩu');
    if (await this.driver.isKeyboardShown()) {
      await this.driver.hideKeyboard();
    }
    await this.tap(this.submitButton, 'nút Login account');
    await this.submitButton.waitForDisplayed({ reverse: true, timeout: 45_000, timeoutMsg: 'Đăng nhập trên app không thành công' });
  }
}
