import { test, type APIResponse } from '@playwright/test';

const NOTES = 'docs/testcases/_book-api/auth/review/execution_notes_api_20261223.md';

/** Câu thông báo mà API trả sau khi đổi (ghi nhận 23-12-2026). */
export const CHANGED_MESSAGES = {
  badCredentials: 'Invalid email or password.',
  missingHeader: 'Missing or invalid Authorization header',
  badToken: 'Invalid or expired token',
  revokedToken: 'Token has been revoked. Please login again.',
} as const;

/**
 * Đánh dấu known issue CHỈ KHI response đúng là hành vi mới đã ghi nhận (401 + câu thông báo).
 * Expected của TC vẫn được assert ngay sau đó; hành vi khác (VD 200, 500) vẫn làm test đỏ.
 */
export async function markApiChanged(response: APIResponse, message: keyof typeof CHANGED_MESSAGES): Promise<void> {
  if (response.status() !== 401) {
    return;
  }
  const body = (await response.json()) as { msg?: string };
  if (body.msg === CHANGED_MESSAGES[message]) {
    test.fail(true, `API đã đổi so với Expected của TC — xem ${NOTES}`);
  }
}
