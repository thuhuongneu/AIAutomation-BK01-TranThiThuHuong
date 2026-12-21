# Android / Appium — app Book

> Cập nhật: 21-12-2026 · Nguồn: kiểm tra thực tế trên máy (adb) + đề BK01 + [appium_rules.md](../../.claude/rules/appium_rules.md)

## App

| Mục | Giá trị |
|---|---|
| Package | `com.anhtester.book` — bản `1.0.0` (versionCode 1, minSdk 23, targetSdk 35) |
| Loại | **Hybrid Capacitor** — chỉ có context `NATIVE_APP`, **không** có `WEBVIEW_*` |
| Driver | `UiAutomator2` (không Flutter, không iOS — iOS chưa có bản app) |
| Nguồn APK | Release `v1.0.0` của repo `anhtester/mobile-app-book` (link sheet ghi `anhtester-book-app` — được chuyển sang repo này). File `book-anhtester-1.0.0.apk` ~7,8 MB. **Không commit `.apk`** (đã `.gitignore`) |
| Đăng nhập | Dùng tài khoản A trong `.env` (đã đăng nhập thử được 21-12-2026) |

## Locator & chờ

Ưu tiên `accessibility id` → `UiSelector` → XPath tương đối (cuối cùng). Chờ theo điều kiện (`waitForDisplayed`/`waitUntil`, timeout mặc định 15 s) vì app tải chậm. Cấm toạ độ cứng, `sleep`, XPath tuyệt đối.

## Giới hạn đã biết

- **Tạo sách (`REQ-BK-BOOK-147`) và lưu thay đổi (`REQ-BK-BOOK-155`) trên app đang lỗi** → dữ liệu sách tạo qua **API**; app chỉ dùng để xem danh sách, lọc danh mục, sắp xếp giá, xem chi tiết.
- Save Profile trên Android lỗi (`REQ-BK-AUTH-122`) — không thuộc phạm vi BK01 (BK01 chỉ BOOK trên app) nhưng TC hồ sơ mobile của gói khác là `@KnownBug`.
- Chi tiết lỗi chung: [systems/book/security-findings.md](../systems/book/security-findings.md).

## Môi trường máy này

- RAM ~16 GB, hay quá tải (Chrome + Android Studio + emulator) → xem [framework/loi-da-gap-va-cach-sua.md](../framework/loi-da-gap-va-cach-sua.md).
- Có 2 AVD: `Pixel_9` (đang dùng, chạy được) và `Pixel_10_Pro_XL` (nặng, treo). Cả hai là **API 37.2 (Android 17 preview)** — **rủi ro** Appium UiAutomator2 chưa hỗ trợ ổn; nếu lỗi lạ khi khảo sát (Ngày 7) → tạo AVD mới API 34/35 (Pixel 8, Google APIs).
- Cần **thiết bị đang chạy** thì mới dùng được Appium MCP (`adb devices` phải có `emulator-5554`).
- Máy **chưa có Python** (lệnh `python` trỏ vào Microsoft Store) — script kit cần Python sẽ không chạy.

## Cấu hình sẽ dựng (Ngày 2/7)

`capabilities.json` (không hard-code trong code) · `src/screens/` (Screen Object) · fixture Appium trong Playwright Test · `systemPort` riêng mỗi device khi chạy song song (số luồng = số device).
