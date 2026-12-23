import { expect, type APIResponse } from '@playwright/test';
import { env } from '../utils/env.config';
import type { ApiRecorder } from './ApiRecorder';
import type { LoginResponse } from './models/auth.models';

/** Status đúng và phản hồi trong ngưỡng thời gian; trả body JSON để assert tiếp. */
export async function expectResponse<T = Record<string, unknown>>(
  recorder: ApiRecorder,
  response: APIResponse,
  status: number,
): Promise<T> {
  expect(response.status(), 'HTTP status (xem attachment request_response)').toBe(status);
  expect(recorder.durationOf(response), 'Thời gian phản hồi (ms)').toBeLessThan(env.apiSlaMs);
  return (await response.json()) as T;
}

/** Schema đăng nhập thành công: msg · accessToken · exp đều là chuỗi không rỗng. */
export function expectLoginSchema(body: LoginResponse): void {
  for (const key of ['msg', 'accessToken', 'exp'] as const) {
    expect(typeof body[key], `${key} phải là chuỗi`).toBe('string');
    expect(body[key], `${key} không được rỗng`).not.toBe('');
  }
  expect(body.msg).toContain('Login successfully');
}

export function setCookies(response: APIResponse, name: string): string[] {
  return response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie' && header.value.startsWith(`${name}=`))
    .map((header) => header.value);
}
