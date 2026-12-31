# Android / Appium — app Book

> Cập nhật: 31-12-2026 · Nguồn: kiểm tra thực tế trên máy (adb) + đề BK01 + [appium_rules.md](../../.claude/rules/appium_rules.md)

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

## Cấu hình

`capabilities.json` (không hard-code trong code) · `src/screens/` (Screen Object) · fixture Appium trong Playwright Test · `systemPort` riêng mỗi device khi chạy song song (số luồng = số device).

## Trạng thái 14 TC + E2E (31-12-2026)

| TC | Kết quả gần nhất |
|---|---|
| 138 · 161 · 162 · 179 · 182 · E2E | Đạt 30-12-2026 (161, 162 đạt ở lượt thứ 3) |
| 136 · 137 · 181 | Known issue giao diện đổi, 30-12-2026 |
| 170 · 173 | Đạt 1 lượt 29-12-2026, sau khi sửa ở chặng 5 |
| 144 · 146 · 167 · 188 | Chưa ổn định, chạy lần cuối 25-12-2026; vẫn trong repo, ngoài bộ 8 TC chốt |
| 189 | Chưa viết: phải chọn ảnh qua trình chọn file của Android |

Lệnh chạy bộ đã đạt: README mục *Chạy test*.

## Bẫy khi chạy

- **Chạy riêng từng TC** (`-g TC_137`), không chạy cả bộ (38 phút); người dùng chốt Android chỉ cần đạt 1 lượt.
- Đừng thêm `--reporter=list`: mất Allure results và ảnh lúc fail.
- "UiAutomator2 crash" thực ra là test hết giờ rồi đóng phiên. `0 books` toàn app = emulator mất mạng → tắt hẳn, cold boot (`adb reboot` không đủ).
- Giá tiền có khoảng trắng không ngắt trước `₫` → tìm bằng `textContains`.
- 162 không còn thấy giá âm (có thể lỗi đã sửa), chưa kết luận vì dữ liệu dùng chung thay đổi.
