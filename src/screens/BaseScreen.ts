import { test } from '@playwright/test';
import type { MobileDriver } from '../fixtures/mobile.fixture';
import { createLogger } from '../utils/logger';

type MobileElement = ReturnType<MobileDriver['$']>;

const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Lớp nền của mọi Screen Object (Android). App Hybrid chỉ có context NATIVE_APP,
 * nên locator dùng accessibility id / UiSelector và chờ theo điều kiện.
 */
export abstract class BaseScreen {
  private readonly log = createLogger(this.constructor.name);

  protected constructor(protected readonly driver: MobileDriver) {}

  protected byAccessibilityId(id: string): MobileElement {
    return this.driver.$(`~${id}`);
  }

  protected byText(text: string): MobileElement {
    return this.driver.$(`android=new UiSelector().text("${text}")`);
  }

  /** Cuộn danh sách tới phần tử có đúng text rồi trả về phần tử đó (thay cho navigate trên web). */
  protected scrollToText(text: string): MobileElement {
    return this.driver.$(
      `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("${text}"))`,
    );
  }

  protected async tap(target: MobileElement, description: string): Promise<void> {
    await this.action(`Chạm ${description}`, async () => {
      await this.waitUntilDisplayed(target, description);
      await target.click();
    });
  }

  /** Giá trị nhập không ghi vào log/report để tránh lộ mật khẩu. */
  protected async type(target: MobileElement, value: string, description: string): Promise<void> {
    await this.action(`Nhập ${description}`, async () => {
      await this.waitUntilDisplayed(target, description);
      await target.setValue(value);
    });
  }

  protected async getText(target: MobileElement, description: string): Promise<string> {
    return this.action(`Đọc ${description}`, async () => {
      await this.waitUntilDisplayed(target, description);
      return (await target.getText()).trim();
    });
  }

  /** Chờ tối đa timeout rồi trả true/false — dùng khi "không hiện" là kết quả hợp lệ. */
  protected async isVisible(target: MobileElement, description: string, timeout = DEFAULT_TIMEOUT_MS): Promise<boolean> {
    return this.action(`Kiểm tra ${description} có hiển thị`, async () => {
      try {
        await target.waitForDisplayed({ timeout });
        return true;
      } catch (error) {
        if (error instanceof Error && /not displayed|still not|timeout/i.test(error.message)) {
          return false;
        }
        throw error;
      }
    });
  }

  async waitUntilDisplayed(target: MobileElement, description: string): Promise<void> {
    await target.waitForDisplayed({
      timeout: DEFAULT_TIMEOUT_MS,
      timeoutMsg: `${description} không hiển thị (timeout ${DEFAULT_TIMEOUT_MS} ms)`,
    });
  }

  private async action<T>(title: string, run: () => Promise<T>): Promise<T> {
    this.log.info(title);
    return test.step(title, run);
  }
}
