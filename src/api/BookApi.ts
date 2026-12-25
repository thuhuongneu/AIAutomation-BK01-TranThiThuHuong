import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '../utils/env.config';
import type { ApiRecorder } from './ApiRecorder';
import type { BookBody, LoginBody, LoginResponse, RegisterBody, UserInfo } from './models/auth.models';

/**
 * Client/service layer cho API Book — tách khỏi test.
 * Mỗi hàm trả APIResponse thô để test tự assert status/header/body.
 */
export class BookApi {
  constructor(
    /** Mỗi lượt gọi dùng context riêng để cookie không tự dính sang request sau. */
    private readonly newContext: () => Promise<APIRequestContext>,
    readonly recorder: ApiRecorder,
  ) {}

  private url(path: string): string {
    return `${env.apiBaseUrl}${path}`;
  }

  private send(method: string, path: string, options: { data?: unknown; headers?: Record<string, string> } = {}): Promise<APIResponse> {
    return this.recorder.record(method, path, options, async () =>
      (await this.newContext()).fetch(this.url(path), { method, ...options }),
    );
  }

  private bearer(token: string): Record<string, string> {
    return { Authorization: `Bearer ${token}` };
  }

  private auth(token?: string): Record<string, string> {
    return token ? this.bearer(token) : {};
  }

  register(body: RegisterBody): Promise<APIResponse> {
    return this.send('POST', '/api/register', { data: body });
  }

  login(body: LoginBody, headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.send('POST', '/api/login', { data: body, headers });
  }

  me(token?: string, headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.send('GET', '/api/me', { headers: { ...this.auth(token), ...headers } });
  }

  logout(token?: string, headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.send('DELETE', '/api/logout', { headers: { ...this.auth(token), ...headers } });
  }

  /** Gửi nguyên văn header Authorization (kiểm token sai định dạng). */
  logoutWithHeader(authorization: string): Promise<APIResponse> {
    return this.send('DELETE', '/api/logout', { headers: { Authorization: authorization } });
  }

  refetchToken(headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.send('POST', '/api/refetch-token', { headers });
  }

  updateProfile(token: string | undefined, body: Record<string, unknown>): Promise<APIResponse> {
    return this.send('PATCH', '/api/profile', { data: body, headers: this.auth(token) });
  }

  deleteUser(token: string, id: string): Promise<APIResponse> {
    return this.send('DELETE', `/api/user/${id}`, { headers: this.bearer(token) });
  }

  createBook(token: string, body: BookBody): Promise<APIResponse> {
    return this.send('POST', '/api/book', { data: body, headers: this.bearer(token) });
  }

  searchBooks(search: Record<string, unknown>): Promise<APIResponse> {
    return this.send('GET', `/api/book?search=${encodeURIComponent(JSON.stringify(search))}`);
  }

  deleteBook(token: string, id: string): Promise<APIResponse> {
    return this.send('DELETE', `/api/book/${id}`, { headers: this.bearer(token) });
  }

  async loginToken(email: string, password: string): Promise<string> {
    const response = await this.login({ email, password });
    if (response.status() !== 200) {
      throw new Error(`Đăng nhập ${email} thất bại: ${response.status()} ${await response.text()}`);
    }
    return ((await response.json()) as LoginResponse).accessToken;
  }

  async meInfo(token: string): Promise<UserInfo> {
    const response = await this.me(token);
    if (response.status() !== 200) {
      throw new Error(`GET /api/me thất bại: ${response.status()}`);
    }
    return (await response.json()) as UserInfo;
  }
}
