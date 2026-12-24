import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface SignUpData {
  name?: string;
  email?: string;
  password?: string;
  confirmation?: string;
}

export class SignUpPage extends BasePage {
  protected readonly path = '/sign-up';
  readonly nameInput: Locator;
  readonly phoneInput: Locator;
  readonly divisionInput: Locator;
  readonly wardInput: Locator;
  readonly addressInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmationInput: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByRole('textbox', { name: 'Name' });
    this.phoneInput = page.getByRole('textbox', { name: 'Phone' });
    this.divisionInput = page.getByRole('combobox', { name: 'Division' });
    this.wardInput = page.getByRole('combobox', { name: 'Ward' });
    this.addressInput = page.getByRole('textbox', { name: 'Address' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.confirmationInput = page.getByRole('textbox', { name: 'Password Confirmation' });
    this.registerButton = page.getByRole('button', { name: 'Register' });
  }

  /** Chỉ điền các ô được truyền vào; ô bỏ trống giữ nguyên. */
  async fill(data: SignUpData): Promise<void> {
    if (data.name !== undefined) await this.type(this.nameInput, data.name, 'Name');
    if (data.email !== undefined) await this.type(this.emailInput, data.email, 'Email');
    if (data.password !== undefined) await this.type(this.passwordInput, data.password, 'Password');
    if (data.confirmation !== undefined) await this.type(this.confirmationInput, data.confirmation, 'Password Confirmation');
  }

  /** Chọn Division → Ward → nhập Address (mỗi ô chỉ bật khi ô trước đã có giá trị). */
  async fillAddress(division: string, ward: string, address: string): Promise<void> {
    await this.type(this.divisionInput, division, 'Division');
    await this.click(this.page.getByRole('option', { name: division, exact: true }), `Division ${division}`);
    await this.type(this.wardInput, ward, 'Ward');
    await this.click(this.page.getByRole('option', { name: ward, exact: true }), `Ward ${ward}`);
    await this.type(this.addressInput, address, 'Address');
  }

  async submit(): Promise<void> {
    await this.click(this.registerButton, 'Register');
  }
}
