# Android / Appium — app Book

> Cập nhật: 25-12-2026 · Nguồn: kiểm tra thực tế trên máy (adb) + đề BK01 + [appium_rules.md](../../.claude/rules/appium_rules.md)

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

## Khảo sát 25-12-2026 (dùng cho `src/screens/`)

- `id` HTML của WebView = `resource-id` Android (không kèm package): `bottom-nav-*`, `book-sort`, `book-filter-toggle`, `book-<id>`, `book-card-edit-<slug>`, `sign-in-*`, `book-form-delete`, `dialog-delete-cancel|action`.
- Ô trong khu lọc có id sinh ngẫu nhiên → XPath theo thứ tự từ cuối (`(//android.widget.EditText)[last()-2]` là ô tìm).
- WebdriverIO 10 mặc định `strictSelectors` → selector theo mẫu khớp nhiều phần tử sẽ ném lỗi; fixture đã đặt `false`.
- `capabilities.json` đặt `noReset: false` → mỗi phiên app trống, phải đăng nhập lại (~1 phút/test).
- Danh sách tải chậm, lúc đầu hiện "0 books" → chờ `Showing [1-9]…`. Sắp xếp không đổi dòng `Showing` → chờ thẻ đầu đổi.
- Emulator mới bật có thể chưa có mạng: `adb shell svc wifi enable` + `svc data enable`.
- Chạy test cần Appium server riêng: `appium --port 4723` (đặt `ANDROID_HOME`); đóng phiên Appium MCP trước để khỏi trùng `systemPort`.
- Giao diện đã đổi so với TC: không còn tiêu đề `Book Management` (thay bằng hero), thẻ 2 cột, không ngày/avatar, điều hướng đáy `Contact` thay `File`.

## Giới hạn đã biết

- **Tạo sách (`REQ-BK-BOOK-147`) và lưu thay đổi (`REQ-BK-BOOK-155`) trên app đang lỗi** → dữ liệu sách tạo qua **API**; app chỉ dùng để xem danh sách, lọc danh mục, sắp xếp giá, xem chi tiết.
- Save Profile trên Android lỗi (`REQ-BK-AUTH-122`) — không thuộc phạm vi BK01 (BK01 chỉ BOOK trên app) nhưng TC hồ sơ mobile của gói khác là `@KnownBug`.
- Chi tiết lỗi chung: [systems/book/security-findings.md](../systems/book/security-findings.md).

## Môi trường máy này

- RAM ~16 GB, hay quá tải (Chrome + Android Studio + emulator) → xem [framework/loi-da-gap-va-cach-sua.md](../framework/loi-da-gap-va-cach-sua.md).
- Có 2 AVD: `Pixel_9` (đang dùng, chạy được) và `Pixel_10_Pro_XL` (nặng, treo). Cả hai là **API 37.2 (Android 17 preview)** — **rủi ro** Appium UiAutomator2 chưa hỗ trợ ổn; nếu lỗi lạ khi khảo sát (Ngày 7) → tạo AVD mới API 34/35 (Pixel 8, Google APIs).
- Kiểm 25-12-2026: Appium `3.7.0` + driver `uiautomator2@8.7.0` đã cài global; AVD có sẵn `Pixel_9`, `Pixel_10_Pro_XL`.
- Cần **thiết bị đang chạy** thì mới dùng được Appium MCP (`adb devices` phải có `emulator-5554`).
- Máy **chưa có Python** (lệnh `python` trỏ vào Microsoft Store) — script kit cần Python sẽ không chạy.

## Cấu hình sẽ dựng (Ngày 2/7)

`capabilities.json` (không hard-code trong code) · `src/screens/` (Screen Object) · fixture Appium trong Playwright Test · `systemPort` riêng mỗi device khi chạy song song (số luồng = số device).

## Đang dở (dừng 25-12-2026) — Ngày 7 chưa đạt

- Đã viết 14 TC + E2E (`src/tests/mobile/`). Lượt cuối 5 PASS (136 known issue, 138, 161, 162, 182) / 10 FAIL; cần thêm ≥ 3 TC và E2E.
- Làm tiếp: khởi động lại emulator → bật `appium --port 4723` → **chạy riêng từng TC** (`-g TC_137`), không chạy cả bộ (38 phút).
- 137, 167: đã sửa (đọc tên thẻ bằng `content-desc`), **chưa chạy lại**. 181, E2E: app hiện `0 books`. 146, 173: UiAutomator2 crash. 144, 170, 179, 188: chưa phân tích.
- Đừng thêm `--reporter=list`: mất Allure results và ảnh lúc fail.
- 162 không còn thấy giá âm (có thể lỗi đã sửa) — chưa xác nhận riêng.
- Chạy lại 25-12 tối (khung 20 phút): thêm **179 PASS** → tổng 6 PASS. 137 fail do UiAutomator2 crash lúc cuộn; 181 `0 books`; 167 quá 5 phút (3 biến thể) → bỏ; E2E chưa chạy tới (đã đổi sang đăng nhập app trước khi xem sách).
- 25-12 19:08: **E2E PASS** (2,7 phút). Android 6/8 PASS (136, 138, 161, 162, 179, 182). TC 137 lại crash UiAutomator2 khi cuộn; còn thiếu 2 TC.

## 28-12-2026 — Ngày 7 đủ chỉ tiêu

- Android **8/8 PASS**: 136, 137, 181 (known issue giao diện đổi), 138, 161, 162, 179, 182; E2E PASS (25-12). Mỗi TC mới đạt 1 lần (user đồng ý).
- 144, 146, 167, 170, 173, 188 vẫn trong repo, chưa ổn định.
- "UiAutomator2 crash" thực ra là test hết giờ rồi đóng phiên. `0 books` toàn app = emulator mất mạng → tắt hẳn, cold boot (`adb reboot` không đủ).
- Giá tiền có khoảng trắng không ngắt trước `₫` → tìm bằng `textContains`.
