import { test } from '@playwright/test';

const NOTES = 'docs/testcases/_book-api/auth/review/execution_notes_web_20261224.md';

/**
 * Đánh known issue CHỈ KHI giao diện đúng là hành vi mới đã ghi nhận (cùng quy ước với api-changes.ts).
 * Gọi ngay trước assertion bị lệch: Expected của TC vẫn được assert, hành vi khác vẫn làm test đỏ.
 */
export function markUiChanged(isRecordedNewBehaviour: boolean, notes = NOTES): void {
  if (isRecordedNewBehaviour) {
    test.fail(true, `Giao diện đã đổi so với Expected của TC — xem ${notes}`);
  }
}
