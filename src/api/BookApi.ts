import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '../utils/env.config';
import type { BookBody, LoginBody, LoginResponse, RegisterBody, UserInfo } from './models/auth.models';

/**
 * Client/service layer cho API Book — tách khỏi test.
 * Mỗi hàm trả APIResponse thô để test tự assert status/header/body.
 */
export class BookApi {
  constructor(private readonly request: APIRequestContext) {}

  private url(path: string): string {
    return `${env.apiBaseUrl}${path}`;
  }

  private bearer(token: string): Record<string, string> {
    return { Authorization: `Bearer ${token}` };
  }

  register(body: RegisterBody): Promise<APIResponse> {
    return this.request.post(this.url('/api/register'), { data: body });
  }

  login(body: LoginBody, headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.post(this.url('/api/login'), { data: body, headers });
  }

  me(token?: string): Promise<APIResponse> {
    return this.request.get(this.url('/api/me'), { headers: token ? this.bearer(token) : {} });
  }

  logout(token?: string): Promise<APIResponse> {
    return this.request.delete(this.url('/api/logout'), { headers: token ? this.bearer(token) : {} });
  }

  refetchToken(headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.post(this.url('/api/refetch-token'), { headers });
  }

  updateProfile(token: string, body: Record<string, unknown>): Promise<APIResponse> {
    return this.request.patch(this.url('/api/profile'), { data: body, headers: this.bearer(token) });
  }

  deleteUser(token: string, id: string): Promise<APIResponse> {
    return this.request.delete(this.url(`/api/user/${id}`), { headers: this.bearer(token) });
  }

  createBook(token: string, body: BookBody): Promise<APIResponse> {
    return this.request.post(this.url('/api/book'), { data: body, headers: this.bearer(token) });
  }

  deleteBook(token: string, id: string): Promise<APIResponse> {
    return this.request.delete(this.url(`/api/book/${id}`), { headers: this.bearer(token) });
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
