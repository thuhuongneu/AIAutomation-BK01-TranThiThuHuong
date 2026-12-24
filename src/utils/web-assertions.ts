import { expect } from '@playwright/test';
import type { BasePage } from '../pages/BasePage';

/** Màu biểu tượng của thông báo nổi: ✓ xanh (thành công) · ! đỏ (lỗi). */
const ICON_COLOR = { success: 'rgb(22, 163, 74)', error: 'rgb(201, 48, 44)' } as const;

/** Thông báo nổi đúng nội dung và đúng loại. Gọi ngay sau thao tác vì toast tự đóng sau ≈ 3 giây. */
export async function expectToast(page: BasePage, message: string, type: keyof typeof ICON_COLOR): Promise<void> {
  // Một assertion duy nhất (nội dung + loại) để toast không kịp đóng giữa hai lần kiểm.
  const icon = page.toast(message).locator('svg').first();
  await expect(icon, `Toast "${message}" (${type})`).toHaveCSS('color', ICON_COLOR[type]);
}
