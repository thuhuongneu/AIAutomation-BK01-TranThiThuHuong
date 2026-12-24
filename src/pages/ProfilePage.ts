import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  protected readonly path = '/user-management/my-profile';
  readonly heading: Locator;
  readonly main: Locator;
  readonly userManagementLink: Locator;
  readonly userMenuItem: Locator;
  readonly nameInput: Locator;
  readonly phoneInput: Locator;
  readonly divisionInput: Locator;
  readonly wardInput: Locator;
  readonly addressInput: Locator;
  readonly emailInput: Locator;
  readonly oldPasswordInput: Locator;
  readonly oldPasswordLabel: Locator;
  readonly passwordInput: Locator;
  readonly confirmationInput: Locator;
  readonly showPasswordButtons: Locator;
  readonly resetButton: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'My Profile' });
    this.main = page.getByRole('main');
    this.userManagementLink = this.main.getByRole('link', { name: 'User management' });
    this.userMenuItem = page.getByTestId('nav-item-user-management');
    this.nameInput = page.getByRole('textbox', { name: 'Name' });
    this.phoneInput = page.getByRole('textbox', { name: 'Phone' });
    this.divisionInput = page.getByRole('combobox', { name: 'Division' });
    this.wardInput = page.getByRole('combobox', { name: 'Ward' });
    this.addressInput = page.getByRole('textbox', { name: 'Address' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.oldPasswordInput = page.getByRole('textbox', { name: 'Old Password' });
    this.oldPasswordLabel = page.locator('label[for="profile-old-password"]');
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.confirmationInput = page.getByRole('textbox', { name: 'Password Confirmation' });
    this.showPasswordButtons = page.getByRole('button', { name: 'Show password' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.saveButton = page.getByRole('button', { name: 'Save Profile' });
  }

  async fillName(name: string): Promise<void> {
    await this.type(this.nameInput, name, 'Name');
  }

  async fillEmail(email: string): Promise<void> {
    await this.type(this.emailInput, email, 'Email');
  }

  /** oldPassword bỏ qua = để trống ô Old Password. */
  async fillPasswords(newPassword: string, oldPassword?: string): Promise<void> {
    if (oldPassword !== undefined) await this.type(this.oldPasswordInput, oldPassword, 'Old Password');
    await this.type(this.passwordInput, newPassword, 'Password');
    await this.type(this.confirmationInput, newPassword, 'Password Confirmation');
  }

  async save(): Promise<void> {
    await this.click(this.saveButton, 'Save Profile');
  }
}
