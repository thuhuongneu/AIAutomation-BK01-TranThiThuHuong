# Chạy test đa trình duyệt

> Cập nhật: 21-12-2026 · Trạng thái: **chưa làm** — điểm cộng tuỳ chọn (+1, gộp với "tự sinh REQ+TC cho module chưa có"). Chỉ làm khi đã xong các chặng bắt buộc.

## Hiện tại

Mặc định **Chromium** (Google Chrome). Debug headed viewport `1600×750`; CI headless `1920×1080` (xem `CLAUDE.md` mục Browser Rules).

## Nếu làm điểm cộng

Thêm project `firefox` và `webkit` trong `playwright.config.ts` (cấu hình rõ ràng, chạy bằng cờ `--project`), chỉ cho suite **Web**. Phải ghi vào README cách chọn trình duyệt. Không đưa vào CI mặc định nếu làm chậm/flaky — để `workflow_dispatch` với input trình duyệt.

**Áp dụng:** cài thêm trình duyệt bằng `npx playwright install firefox webkit`; locator `getByRole`/`getByLabel` giữ nguyên, nếu lệch giữa trình duyệt thì ghi vào [loi-da-gap-va-cach-sua.md](loi-da-gap-va-cach-sua.md).
