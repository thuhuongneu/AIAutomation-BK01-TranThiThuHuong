import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignInPage extends BasePage {
  protected readonly path = '/sign-in';
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly invalidPasswordText: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByRole('textbox', { name: 'Email address' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.loginButton = page.getByRole('button', { name: 'Login account' });
    this.invalidPasswordText = page.getByText('Invalid password, please try again.');
  }

  async fill(email: string, password: string): Promise<void> {
    await this.type(this.emailInput, email, 'Email address');
    await this.type(this.passwordInput, password, 'Password');
  }

  async submit(): Promise<void> {
    await this.click(this.loginButton, 'Login account');
  }

  async login(email: string, password: string): Promise<void> {
    await this.fill(email, password);
    await this.submit();
  }
}
