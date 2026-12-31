import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Dashboard cùng khung chung của trang đã đăng nhập: menu trái, nút avatar, menu tài khoản. */
export class DashboardPage extends BasePage {
  protected readonly path = '/';
  readonly accountButton: Locator;
  readonly sidebarLinks: Locator;
  readonly dashboardMenuItem: Locator;
  readonly logoutButton: Locator;
  readonly welcomeHeading: Locator;
  readonly welcomeDescription: Locator;
  readonly guestCard: Locator;
  readonly loadedBookList: Locator;
  readonly createBookHeading: Locator;
  readonly userManagementHeading: Locator;
  readonly newUserButton: Locator;

  constructor(page: Page) {
    super(page);
    this.accountButton = page.getByTestId('account-button');
    this.sidebarLinks = page.getByRole('navigation').getByRole('link');
    this.dashboardMenuItem = page.getByTestId('nav-item-home');
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
    this.welcomeHeading = page.getByRole('heading', { name: /^Welcome / });
    this.welcomeDescription = page.getByTestId('home-welcome-link').locator('..').getByRole('paragraph');
    this.guestCard = page.getByText('Book management sign in');
    this.loadedBookList = page.getByText(/Showing [1-9]/);
    this.createBookHeading = page.getByRole('heading', { name: 'Create a new book' });
    this.userManagementHeading = page.getByRole('heading', { name: 'User Management' });
    this.newUserButton = page.getByRole('button', { name: 'New user' });
  }

  /** Chỉ bấm khi avatar đã có chữ cái đầu: lúc header còn ở trạng thái khách, nút không mở menu tài khoản. */
  async openAccountMenu(): Promise<void> {
    await this.click(this.accountButton.filter({ hasText: /\S/ }), 'nút avatar');
  }

  async openProfile(): Promise<void> {
    await this.openAccountMenu();
    await this.click(this.page.getByRole('menuitem', { name: 'Profile' }), 'Profile');
  }

  async openDashboard(): Promise<void> {
    await this.click(this.dashboardMenuItem, 'mục Dashboard');
  }

  /** Email hiển thị trong menu tài khoản đang mở. */
  accountEmail(email: string): Locator {
    return this.page.getByText(email, { exact: true });
  }

  async logout(): Promise<void> {
    await this.openAccountMenu();
    await this.click(this.logoutButton, 'Logout');
  }
}
