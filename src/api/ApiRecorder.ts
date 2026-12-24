import type { APIResponse } from '@playwright/test';

export interface SendOptions {
  data?: unknown;
  headers?: Record<string, string>;
}

export interface Registered {
  email: string;
  /** Gồm cả mật khẩu mới nếu test đổi mật khẩu, để vẫn dọn được. */
  passwords: string[];
  deletedByTest: boolean;
  /** Tạo qua giao diện: có thể test dừng trước khi tài khoản được tạo. */
  optional?: boolean;
}

const SECRET_KEYS = /^(password|password_old|accessToken|refetchToken|authorization|cookie)$/i;

function mask(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(mask);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, SECRET_KEYS.test(key) && typeof item === 'string' ? '***' : mask(item)]),
    );
  }
  return typeof value === 'string' && value.length > 300 ? `${value.slice(0, 80)}…(${value.length} ký tự)` : value;
}

function maskCookie(cookie: string): string {
  return cookie.replace(/^([^=]+)=[^;]+/, '$1=***');
}

/**
 * Ghi lại mọi lượt gọi API của một test: thời gian phản hồi, request/response đã che,
 * và các tài khoản tạo thành công (201) để fixture dọn sau test.
 */
export class ApiRecorder {
  readonly exchanges: string[] = [];
  readonly registered: Registered[] = [];
  private readonly durations = new WeakMap<APIResponse, number>();

  async record(
    method: string,
    path: string,
    options: SendOptions,
    send: () => Promise<APIResponse>,
  ): Promise<APIResponse> {
    const startedAt = Date.now();
    const response = await send();
    const duration = Date.now() - startedAt;
    this.durations.set(response, duration);
    this.trackAccount(path, options, response);
    this.exchanges.push(await this.describe(method, path, options, response, duration));
    return response;
  }

  /** Khai báo tài khoản sắp tạo qua giao diện để fixture dọn sau test. */
  trackUiAccount(email: string, password: string): void {
    this.registered.push({ email, passwords: [password], deletedByTest: false, optional: true });
  }

  addPassword(email: string, password: string): void {
    this.find(email)?.passwords.push(password);
  }

  markDeleted(email: string): void {
    const account = this.find(email);
    if (account) {
      account.deletedByTest = true;
    }
  }

  private find(email: string): Registered | undefined {
    return this.registered.find((account) => account.email === email);
  }

  durationOf(response: APIResponse): number {
    return this.durations.get(response) ?? Number.NaN;
  }

  private trackAccount(path: string, options: SendOptions, response: APIResponse): void {
    if (path !== '/api/register' || response.status() !== 201) {
      return;
    }
    const body = options.data as Partial<Record<'email' | 'password', unknown>>;
    if (typeof body.email === 'string' && typeof body.password === 'string') {
      this.registered.push({ email: body.email, passwords: [body.password], deletedByTest: false });
    }
  }

  private async describe(
    method: string,
    path: string,
    options: SendOptions,
    response: APIResponse,
    duration: number,
  ): Promise<string> {
    const text = await response.text();
    let body: unknown = text.slice(0, 500);
    try {
      body = mask(JSON.parse(text));
    } catch {
      // Body không phải JSON: giữ đoạn đầu dạng chuỗi.
    }
    const cookies = response
      .headersArray()
      .filter((header) => header.name.toLowerCase() === 'set-cookie')
      .map((header) => maskCookie(header.value));
    return JSON.stringify(
      {
        request: { method, path, headers: mask(options.headers ?? {}), body: mask(options.data) },
        response: { status: response.status(), durationMs: duration, setCookie: cookies, body },
      },
      null,
      2,
    );
  }
}
