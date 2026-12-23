import { setCookies } from './assertions';
import type { BookApi } from './BookApi';
import type { LoginResponse } from './models/auth.models';

export interface Session {
  accessToken: string;
  refreshToken: string;
}

/** Đăng nhập và lấy accessToken (body) + refetchToken (cookie) của cùng một phiên. */
export async function openSession(api: BookApi, email: string, password: string): Promise<Session> {
  const response = await api.login({ email, password });
  if (response.status() !== 200) {
    throw new Error(`Đăng nhập để mở phiên thất bại: ${response.status()}`);
  }
  const [cookie] = setCookies(response, 'refetchToken');
  if (!cookie) {
    throw new Error('Đăng nhập không trả cookie refetchToken');
  }
  const { accessToken } = (await response.json()) as LoginResponse;
  return { accessToken, refreshToken: cookie.slice('refetchToken='.length).split(';')[0] };
}

export const refreshCookie = (value: string): Record<string, string> => ({ Cookie: `refetchToken=${value}` });

/** Đổi ký tự đầu của một đoạn JWT (1 = payload, 2 = chữ ký) để token không còn hợp lệ. */
export function tamperJwt(token: string, segment: 1 | 2): string {
  const parts = token.split('.');
  parts[segment] = `${parts[segment].startsWith('A') ? 'B' : 'A'}${parts[segment].slice(1)}`;
  return parts.join('.');
}
