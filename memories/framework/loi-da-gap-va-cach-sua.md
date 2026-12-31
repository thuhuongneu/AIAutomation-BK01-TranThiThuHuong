# Lỗi đã gặp và cách sửa

> Cập nhật: 31-12-2026 · **File sống — ghi thêm mỗi khi gặp lỗi mới** (bắt buộc theo đề, chặng 1 & 6). Mỗi mục: triệu chứng → nguyên nhân → cách sửa. Không ghi mật khẩu/token.

## Môi trường (Ngày 0)

| Triệu chứng | Nguyên nhân | Cách sửa |
|---|---|---|
| Emulator treo ở "Starting up" rất lâu, máy đơ | RAM 92% / CPU 89%: Chrome ~4,8 GB + Android Studio ~2,3 GB; AVD `Pixel_10_Pro_XL` màn lớn, nặng | Đóng Chrome/VS Code, dùng AVD **`Pixel_9`**, chờ **cold boot** lần đầu (3–10 phút). Cảnh báo "khuyến nghị 16384 MiB RAM" chỉ là gợi ý — bấm OK |
| Kéo APK vào emulator: `INSTALL_FAILED_UPDATE_INCOMPATIBLE … signatures do not match` | Emulator đã có sẵn bản `com.anhtester.book` 1.0 ký khác chữ ký | `adb uninstall com.anhtester.book` rồi `adb install book-anhtester-1.0.0.apk` (chỉ gỡ app trên máy ảo) |
| `adb devices` trống dù đã mở Android Studio | Emulator chưa boot xong / daemon adb chưa chạy | Chờ boot; `adb devices` tự khởi động daemon; đợi tới khi thấy `emulator-5554 device` |
| Lệnh `python` báo "Python was not found" | Máy chưa cài Python (alias Microsoft Store) | Không phụ thuộc Python; dùng Node/PowerShell. Script kit cần Python (`scripts/…`) cũng chưa có trong repo — xem [toolkit](../toolkit/hien-trang-repo-va-cong-cu.md) |
| PowerShell: hàm tên `rd` chạy ra `Remove-Item` | `rd` là alias dựng sẵn, chạy trước hàm tự đặt | Đặt tên hàm dạng Verb-Noun (VD `Read-Entry`) |
| Google Doc/Sheet đề yêu cầu đăng nhập, agent không đọc được | Tài liệu riêng tư | Người dùng tải file về (`.xlsx`/`.docx`) — đọc bằng PowerShell `System.IO.Compression` |
| `tsc`: `Option baseUrl has been removed` / `Non-relative paths are not allowed` | TypeScript 7 bỏ `baseUrl` | Bỏ `baseUrl` + `paths` khỏi tsconfig; dùng import tương đối |
| `tsc`: `Cannot find name ChainablePromiseElement` | Kiểu global của WebdriverIO không nạp theo `types` | Tự định nghĩa `type MobileElement = ReturnType<MobileDriver["$"]>` trong `BaseScreen.ts` |
| `npm run smoke`: `No tests found` | `--grep @Smoke` khớp **tag Playwright**, không khớp `allure.tags` | Khai `{ tag: ["@API","@Smoke"] }` ở `test(...)` song song với `describeTest` (Allure) |
| Giới hạn API ≤ 3 luồng | `workers` của Playwright là cấu hình **toàn cục**, không đặt riêng từng project | `resolveWorkers()` trong config đọc `--project=` từ `process.argv`; `npm test` chạy tuần tự `api` rồi `web` qua `scripts/run-suites.mjs` |
| `sed`: `\n` thành chữ `n` khi chèn nhiều dòng | `sed a` trong Git Bash không diễn giải `\n` đầu chuỗi | Kiểm lại file sau khi sửa hàng loạt; sửa bằng `sed s///` |

## Rủi ro đã biết, chưa xảy ra

- AVD là **API 37.2 (Android 17 preview)** → Appium UiAutomator2 có thể không tương thích. Nếu khảo sát app lỗi lạ: tạo AVD API 34/35.

## Script / ứng dụng / flaky

| Loại | Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|---|
| Ứng dụng | 23-12-2026: `TC_073` · `074` · `081` đỏ (nhận `401`) | API đổi sau 19-09-2026: sai email / mật khẩu cùng trả `401`; `F-19` đã hết | Giữ Expected, ghi `auth/review/execution_notes_api_20261223.md`; đánh known issue qua `src/api/api-changes.ts` |
| Ứng dụng | 23-12-2026: `TC_088` · `089` · `095` · `097` · `104` đỏ | API đổi body / câu thông báo 401. `F-16` · `F-17` đã được sửa | Như trên |
| Script | Cookie từ lần đăng nhập tự dính sang request sau ("thiếu cookie" mà server vẫn nhận) | `APIRequestContext` giữ cookie jar | `BookApi` tạo context mới cho mỗi lượt gọi |
| Script | Token lộ vào report | Thông điệp `expect` chứa body response thành tên step | Không đưa body vào message; body chỉ nằm trong attachment đã che |
| Script | Sinh `allure-results/` ở gốc project | Truyền `--reporter=...,allure-playwright` đè cấu hình `resultsDir` | Không truyền `--reporter` khi cần report |
| Môi trường | `TC_067` đỏ ngẫu nhiên | Server production có lúc trả lời > 2 giây | `API_SLA_MS=5000` |
| Môi trường | 24-12-2026: Web headed 5 luồng làm Chrome crash (`0xC000012D`), máy đơ | Thiếu bộ nhớ | Người dùng yêu cầu **headless mặc định**; xem thì `--headed --workers=1` |
| Script | Toast sonner không có `data-type` | — | Phân biệt thành công / lỗi bằng màu icon (`src/utils/web-assertions.ts`) |
| Script | Bấm avatar không mở menu | Header đang ở trạng thái khách | Lọc nút có chữ cái (`DashboardPage.openAccountMenu`) |
| Ứng dụng | Bấm Logout khi trang còn tải thì `DELETE /api/logout` bị huỷ | — | Chờ dòng `Showing 1–… of … books` trước khi Logout (`TC_115`), không dùng `networkidle` |
| Ứng dụng | Sau đăng xuất từ My Profile, Sign in lúc có lúc không kèm `?redirect=` | — | Mở lại `/sign-in` trước khi đăng nhập |
| Ứng dụng | 24-12-2026: `/api/user` chỉ sửa / xoá được chính mình; tài khoản tạo ở trạng thái khoá **không xoá được** | Đổi quyền API | Không tạo tài khoản khoá mới; dùng lại tài khoản khoá ở `.env` (`LOCKED_USER_*`) |
| Ứng dụng | 29-12-2026: trang Book gọi lại `GET /api/book` vô hạn (400), `TC_115` lúc đạt lúc đỏ | Truy vấn theo danh mục bị API từ chối | Chưa xử lý; chặn `/api/category-book` thì hết lặp |
| Script | Test `test.fail` che mất lỗi dọn tài khoản ở teardown | Lỗi teardown bị tính là fail dự kiến | Kiểm `reports/logs/accounts.log` sau mỗi lượt |
| Quy trình | Sau khi sửa code, người dùng chỉ muốn chạy lại case bị ảnh hưởng, không chạy full Android (15 case mất 25–45 phút) | — | Chạy `-g "TC_…"`; lượt bị cắt ngang để sót sách test, phải dọn theo `DATA_PREFIX` |

## Chặng 6 (30-12-2026) — chạy và xử lý đỏ

| Loại | Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|---|
| Ứng dụng | Web mỗi lượt đỏ một case khác nhau (`500`, `400`, `401` cho token vừa cấp, đăng nhập > 10 s) | Nhiều khả năng do vòng lặp `GET /api/book` của `TC_115` dội server (suy luận) | Chặn `**/api/category-book*` trong `TC_115` (`BUG_book_1798613600_TC115`); test mới mở `/book-management` cũng phải chặn |
| Môi trường | Dựng / dọn tài khoản lỗi ngẫu nhiên | Server dùng chung | `withSetupRetry` (3 lần, chỉ Arrange) và dọn 2 lần trong `base.fixture.ts`; soát `SETUP_RETRY` trong `reports/logs/accounts.log` |
| Script | Android: sau khi chọn sắp xếp, cuộn 30 lần không thấy `Showing …` (`TC_161`, `162`) | Cuộn lúc danh sách đang tải nên trôi qua dòng đó | Chờ `resultLine` hiện rồi mới `scrollTo` |
| Môi trường | Emulator mất mạng, `svc wifi enable` không đủ | Wi-Fi ảo không tự nối | `adb shell cmd wifi connect-network AndroidWifi open` |

## Chặng 7 (31-12-2026) — bảo trì locator

| Loại | Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|---|
| Script | XPath `following::p[1]` có thể bắt nhầm phần tử ở khối khác khi giao diện đổi | `following::` tìm trên cả trang, không giới hạn trong thẻ | Neo vào `data-testid` của thẻ rồi tìm bên trong. App có `data-testid` ở phần lớn phần tử, ưu tiên khi role/label không đủ |
| Script | Đọc kết quả test `test.fail` sau khi sửa locator dễ nhầm | "passed" chỉ nghĩa là đỏ như dự kiến | Mở `statusDetails` trong `reports/allure-results` xem có đỏ đúng lý do đã ghi không |

## Chặng 9 (31-12-2026) — truy vết

| Loại | Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|---|
| Script | `playwright test --list` ghi thêm kết quả `skipped` không có `testId` vào `reports/allure-results` | Reporter Allure vẫn chạy khi chỉ liệt kê | Thêm `--reporter=list` khi dùng `--list` hoặc khi chạy thử vài test không cần report |
| Dữ liệu | Còn sót 3 tài khoản test (`tc115` 24-12, `e2e` 25-12, `tc122a` 30-12) | Không có dòng `DELETE` trong `accounts.log`; nhiều khả năng lượt chạy bị cắt ngang trước khi dọn xong | Đã xoá `tc115`, `tc122a` (31-12). **Tài khoản `e2e` chưa xoá được**: mật khẩu sinh ngẫu nhiên không lưu ở đâu, API chỉ cho tự xoá mình (403). Muốn xoá phải nhờ người quản trị hệ thống. Sau khi cắt ngang một lượt, tìm `GET /api/user?search=` theo `DATA_PREFIX` |
| Script | Lấy số liệu cho RTM bị lẫn lượt cũ | `allure-results` cộng dồn | Đổi tên thư mục cũ trước khi chạy lượt cuối |
