import { test, type Locator, type Page } from '@playwright/test';
import { env } from '../utils/env.config';
import { createLogger } from '../utils/logger';

const VISIBLE_TIMEOUT_MS = 10_000;

/**
 * Lớp nền của mọi Page Object. Chỉ chứa thao tác dùng chung; locator và hành vi
 * nghiệp vụ nằm ở lớp con (chỉ viết sau khi đã inspect DOM thật).
 * Mỗi thao tác là một test.step (sub-step trong report) và ghi một dòng log.
 */
export abstract class BasePage {
  private readonly log = createLogger(this.constructor.name);

  protected constructor(protected readonly page: Page) {}

  protected abstract readonly path: string;

  /** Thông báo nổi ở góc trên bên phải; tự đóng sau ≈ 3 giây nên assert ngay sau thao tác. */
  toast(message: string): Locator {
    return this.anyToast.filter({ hasText: message });
  }

  get anyToast(): Locator {
    return this.page.locator('[data-sonner-toast]');
  }

  async navigate(): Promise<void> {
    await this.action(`Mở trang ${this.path}`, async () => {
      await this.page.goto(`${env.webBaseUrl}${this.path}`);
    });
  }

  protected async click(target: Locator, description: string): Promise<void> {
    await this.action(`Bấm ${description}`, () => target.click());
  }

  /** Giá trị nhập không ghi vào log/report để tránh lộ mật khẩu. */
  protected async type(target: Locator, value: string, description: string): Promise<void> {
    await this.action(`Nhập ${description}`, () => target.fill(value));
  }

  protected async getText(target: Locator, description: string): Promise<string> {
    return this.action(`Đọc ${description}`, async () => (await target.innerText()).trim());
  }

  /** Chờ tối đa timeout rồi trả true/false — dùng khi "không hiện" là kết quả hợp lệ. */
  protected async isVisible(target: Locator, description: string, timeout = VISIBLE_TIMEOUT_MS): Promise<boolean> {
    return this.action(`Kiểm tra ${description} có hiển thị`, async () => {
      try {
        await target.waitFor({ state: 'visible', timeout });
        return true;
      } catch (error) {
        if (error instanceof Error && error.name === 'TimeoutError') {
          return false;
        }
        throw error;
      }
    });
  }

  private async action<T>(title: string, run: () => Promise<T>): Promise<T> {
    this.log.info(title);
    return test.step(title, run);
  }
}
