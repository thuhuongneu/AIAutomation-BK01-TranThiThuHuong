import { BaseScreen } from './BaseScreen';

export type Tab = 'dashboard' | 'user-management' | 'book-management';

/** Header và thanh điều hướng đáy — có ở mọi màn. */
export class AppScreen extends BaseScreen {
  get accountMenuButton() {
    return this.byResourceId('account-menu-button');
  }

  get guestCard() {
    return this.byResourceId('home-sign-in');
  }

  tab(name: Tab) {
    return this.byResourceId(`bottom-nav-${name}`);
  }

  async openTab(name: Tab): Promise<void> {
    await this.tap(this.tab(name), `tab ${name}`);
  }

  /** App tải chậm ở lần mở đầu: chờ thẻ đăng nhập của khách trên Dashboard. */
  async waitForGuestHome(): Promise<void> {
    await this.guestCard.waitForDisplayed({ timeout: 90_000, timeoutMsg: 'Dashboard khách không tải được' });
  }
}
