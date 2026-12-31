# AIAutomation-BK01 — Automation hệ thống Book

Đề tài cuối khoá **BK01** (AI Test Automation – Anh Tester) · học viên **Trần Thị Thu Hương**.

| | |
|---|---|
| Hệ thống | Web `https://book.anhtester.com` · API `https://book.anhtester.com/swagger` · Android `com.anhtester.book` |
| Phạm vi | Module **AUTH** (API + Web) · module phụ **BOOK** (Android) |
| Stack | TypeScript · Playwright Test (Web + API) · Appium + UiAutomator2 (client WebdriverIO) · Allure · npm |

> ⚠️ Hệ thống là **Production dùng chung**. Test chỉ thao tác trên dữ liệu **do chính lượt chạy tạo** (tiền tố `DATA_PREFIX`) và dọn sạch sau khi chạy.

## Số liệu (lần chạy cuối)

| Nền tảng | Test | Kết quả chạy | TC đã automate | ✅ Đúng Expected | ❌ Lỗi đã biết | 🔶 Lệch Expected | ⚠️ Chưa ổn định | Thời gian |
|---|:-:|---|:-:|:-:|:-:|:-:|:-:|---|
| API | 73 | 73/73 đúng dự kiến | 43 | 34 | 1 | 8 | 0 | 44 giây |
| Web | 38 | 38/38 đúng dự kiến | 30 | 18 | 1 | 11 | 0 | 1 phút 48 giây |
| Android + E2E | 9 | 9/9 đúng dự kiến | 14 + 1 E2E | 7 + 1 E2E | 0 | 3 | 4 | khoảng 17 phút |

- **Pass rate API + Web: 100%** (52/52 TC), đã bỏ 2 TC lỗi đã biết và 19 TC lệch Expected ra khỏi phép tính. Tính trên toàn bộ 73 TC thì đúng Expected 52/73 (71%).
- **"Đúng dự kiến"** gồm cả test đánh `test.fail`: lỗi đã biết và TC lệch phải đỏ đúng lý do đã ghi thì mới được tính. Vì vậy report Allure hiện 100%.
- **🔶 Lệch Expected:** API / giao diện đã đổi sau khi bộ TC được viết. Expected giữ nguyên, từng chỗ lệch ghi ở [API](docs/testcases/_book-api/auth/review/execution_notes_api_20261223.md) · [Web](docs/testcases/_book-api/auth/review/execution_notes_web_20261224.md) · [Android](docs/testcases/_book-api/book/review/execution_notes_mobile_20261225.md).
- **⚠️ Chưa ổn định:** `BK_BOOK_TC_144`, `146`, `167`, `188`, nằm ngoài 8 TC Android đã chốt (9 test ở cột *Test* = 8 TC này + E2E). `BK_BOOK_TC_170`, `173` đạt 1 lượt ngày 29-12-2026.
- API + Web chạy 31-12-2026 bằng `npm test` (tổng 2 phút 41 giây); trên CI cả job mất 4 phút 49 giây ([lượt chạy](https://github.com/thuhuongneu/AIAutomation-BK01-TranThiThuHuong/actions/runs/52900318711)). Android chạy 30-12-2026.
- Kết quả từng TC, nối với REQ và bug: [ma trận truy vết (RTM)](docs/traceability/_book-api/traceability_matrix.md).

![Allure report API + Web: 111 test chạy đúng dự kiến](docs/executions/_book-api/api_web_report_20261231.png)

## Cần có sẵn (prerequisites)

| Công cụ | Dùng cho |
|---|---|
| Node.js 20 trở lên (đang dùng 24) + npm | Toàn bộ |
| Google Chrome | Test Web (`channel: chrome`) |
| 2 tài khoản A, B tự đăng ký trên hệ thống Book | Test quyền sở hữu dữ liệu |
| 1 tài khoản đang bị khoá (`LOCKED_USER_*` trong `.env`) | Chỉ `BK_AUTH_TC_134` |
| Android SDK + emulator, app `com.anhtester.book`, Appium server + driver `uiautomator2` | Chỉ test Android |

Không cần cài Allure hay Java lên máy để xem report.

## Cài đặt

```bash
npm install
npx playwright install chromium
cp .env.example .env     # rồi điền tài khoản A, B (KHÔNG commit .env)
```

## Chạy test

| Lệnh | Việc |
|---|---|
| `npm test` | API (tối đa 3 luồng) rồi Web (5 luồng) |
| `npm run test:api` · `npm run test:web` | Từng nền tảng |
| `npm run test:web -- --headed` | Web mở trình duyệt để xem (mặc định chạy ẩn) |
| `npm run test:mobile` | Android — cần Appium server + emulator đang chạy |
| `npm run smoke` | Chỉ các test `@Smoke` của API |
| `npm run typecheck` | Kiểm tra TypeScript |

Mọi output nằm trong `reports/` (`allure-results/` · `allure-report/` · `html/` · `logs/` · `test-artifacts/`) và **không commit**.

Android chạy bộ đã đạt (8 TC + E2E), cần bật emulator và `appium --port 4723` trước (PowerShell):

```powershell
node node_modules/@playwright/test/cli.js test --project=mobile -g "TC_136|TC_137|TC_138|TC_161|TC_162|TC_179|TC_181|TC_182|E2E_BK_01"
```

### Đổi số luồng

Mặc định 5 luồng (`WORKERS`), riêng API tối đa 3 (`API_WORKERS`) vì server dùng chung. Đổi lâu dài thì sửa hai biến này trong `.env`; đổi tạm trong cửa sổ terminal đang mở (PowerShell):

```powershell
$env:WORKERS=2; npm run test:web
```

API luôn lấy số nhỏ hơn giữa `WORKERS` và `API_WORKERS`. Đừng truyền `--workers` cho API vì tham số này bỏ qua giới hạn 3 luồng. Android luôn chạy 1 luồng (một emulator).

### Mở report

```bash
npm run report
```

Lệnh này che email/mật khẩu test, sinh report Allure rồi mở trên trình duyệt. Report xếp theo nền tảng → chức năng → TC ID (`allurerc.mjs`). Kết quả cộng dồn giữa các lần chạy; muốn report sạch thì xoá `reports/allure-results` trước khi chạy.

## CI — GitHub Actions

Workflow `.github/workflows/playwright.yml` chạy API rồi Web (chạy ẩn) khi `push`, `pull_request` vào `main`, chạy tay (`workflow_dispatch`) và theo lịch 03:00 giờ Việt Nam. Có cache npm; mỗi lúc chỉ một lượt chạy vì server dùng chung. Android chạy local, không chạy trên CI.

Cần 6 secret ở **Settings → Secrets and variables → Actions** (cùng giá trị với `.env`): `USER_A_EMAIL`, `USER_A_PASSWORD`, `USER_B_EMAIL`, `USER_B_PASSWORD`, `LOCKED_USER_EMAIL`, `LOCKED_USER_PASSWORD`.

**Report mới nhất (bấm xem luôn):** <https://thuhuongneu.github.io/AIAutomation-BK01-TranThiThuHuong/> — cập nhật sau mỗi lượt chạy trên `main`; link cũng hiện ở trang run.

Tải report của một lượt chạy cụ thể: trang run → **Artifacts** → tải `allure-report` → giải nén → mở `index.html`.

> Repo public nên artifact ai đăng nhập GitHub cũng tải được: `scripts/redact-reports.mjs` che email/mật khẩu/JWT trước khi sinh report, CI tắt trace và **không** upload `reports/html`, `reports/test-artifacts`.

## Report Android (chạy local trên emulator)

Lần chạy 30-12-2026: **8 TC Android + 1 E2E đạt**. `BK_BOOK_TC_161` và `BK_BOOK_TC_162` fail 2 lần, đạt ở lần chạy thứ 3 trong ngày. Report được sinh lại từ kết quả của lần chạy đó (mã commit trên ảnh là lúc sinh report).

![Allure report Android: 9/9 test đạt](docs/executions/_book-api/android_report_20261230.png)

## Cấu trúc

```text
src/
├─ api/            client/service layer + models (BookApi.ts) — tách khỏi test
├─ pages/          Page Object (BasePage) — Web
├─ screens/        Screen Object (BaseScreen) — Android
├─ setup/          global-setup (thông tin môi trường cho Allure)
├─ fixtures/       base (API + tài khoản tạm tự dọn) · web (ảnh cuối test) · mobile (phiên Appium)
├─ utils/          env.config · logger · TestDataGenerator · allure.meta
└─ tests/{api,web,mobile}/<module>/   test theo nền tảng
capabilities.json  capabilities Android (không hard-code trong code)
test-data/         dữ liệu data-driven JSON (VD auth/register-invalid-email.json)
scripts/           run-suites.mjs (chạy tuần tự API → Web) · redact-reports.mjs (che bí mật trong report)
.github/workflows/ CI GitHub Actions
docs/              requirements · testcases (+ review) · bugs · traceability (RTM) · executions (ảnh report)
memories/          bộ nhớ dự án (xem memories/MEMORY.md)
```

## Quy ước

- **Giữ nguyên TC ID** (`BK_AUTH_TC_xxx`, `BK_BOOK_TC_xxx`) làm label `testId`; không sửa Expected/bước của TC.
- **`@KnownBug`**: viết đúng Expected, đánh `test.fail` kèm link bug trong `docs/bugs/_book-api/` — không hạ assert, không tính vào pass rate.
- 5 luồng song song mặc định (`WORKERS`), API tối đa 3 (`API_WORKERS`) vì server dùng chung.
- Không hard sleep; chờ theo điều kiện. Mọi test có metadata Allure (tên tiếng Việt, mô tả, severity, tags, `testId`) và ảnh cuối test (cả PASS lẫn FAIL).

## Tiến độ

| Ngày | Chặng | Trạng thái |
|---|---|---|
| 1 | 0 kit · 1 memories | ✅ |
| 2 | 2 chọn case · 3 framework | ✅ khung chạy 1 lệnh (`npm test`) — báo cáo chọn TC ở `docs/testcases/_book-api/*/review/automation_review_*_20261221.md` |
| 3–4 | 4 script API | ✅ 43 TC: 34 đạt · 1 lỗi đã biết · 8 lệch do API đổi ([ghi nhận](docs/testcases/_book-api/auth/review/execution_notes_api_20261223.md)) — 8 TC lệch đánh known issue |
| 5 | 4 script Web | ✅ 30 TC: 18 đạt · 1 lỗi đã biết · 11 lệch do giao diện/API đổi ([ghi nhận](docs/testcases/_book-api/auth/review/execution_notes_web_20261224.md)) |
| 7 | 4 script Android + E2E | ✅ Android 8/8 đạt (TC 136, 137, 181 là known issue do giao diện đổi) · E2E đạt; 4 TC đã viết còn chưa ổn định: 144, 146, 167, 188 ([ghi nhận](docs/testcases/_book-api/book/review/execution_notes_mobile_20261225.md)) |
| 8 | 5 review code | ✅ đã sửa theo [báo cáo](docs/testcases/_book-api/auth/review/automation_code_review_20261229.md): API 73/73 đạt 2 lượt · Web 37/38 rồi 38/38 (`TC_115` chưa ổn định do lỗi trang Book); Android chạy lại 5 case đã sửa: 5/5 đạt 1 lượt |
| 9 | 6 chạy & xử lý đỏ | ✅ API 73/73 · Web 38/38 đạt 2 lượt liên tiếp; Android 8/8 + E2E đạt ([ghi nhận](docs/testcases/_book-api/auth/review/execution_notes_day9_20261230.md)) |
| 10–11 | 8 report + CI | ✅ CI xanh trên `main`: API 73/73 · Web 38/38 ([lượt chạy](https://github.com/thuhuongneu/AIAutomation-BK01-TranThiThuHuong/actions/runs/52713344776), có artifact `allure-report`) · report Android đính ở mục *Report Android* |
| 12 | 7 bảo trì | ✅ `/heal-locators`: rà 46 locator Web, sửa 1 locator dễ gãy, `TC_113` chạy đúng dự kiến 2 lượt ([trước/sau](docs/testcases/_book-api/auth/review/maintenance_locator_20261231.md)) |
| 13 | 9 truy vết | ✅ [RTM Book](docs/traceability/_book-api/traceability_matrix.md): cột Automation + kết quả lần chạy cuối cho 87 TC; chuỗi REQ → TC → script → kết quả → bug không đứt |
| 14 | 10 README & nộp | ✅ README, rà lại `memories/`, kiểm điều kiện nộp |

## AI sinh gì – mình đã kiểm/sửa gì

| Chặng | AI sinh | Mình kiểm / sửa |
|---|---|---|
| 0–1 | Dọn kit khỏi hệ thống cũ, viết lại `CLAUDE.md`/rules cho BK01, dựng `memories/` | Chọn bỏ Perfex CRM, xác nhận kit mới nhất; kiểm không có mật khẩu trong repo |
| 2 | Chấm 191 TC theo bảng tiêu chí automation → chọn 43 API · 30 Web · 15 Android, loại có lý do | Yêu cầu đối chiếu với tiêu chí đề và bổ sung phần thiếu. _(Đọc danh sách chọn/loại: điền sau khi đã đọc)_ |
| 3 | Khung Playwright TS + Allure + fixture + client API; test mẫu `BK_AUTH_TC_106` · data-driven `BK_AUTH_TC_064` (6 biến thể) | AI đã chạy `npm test` 2 lần liên tiếp đều xanh. _(Phần tự chạy thử và xem report: điền sau)_ |
| 4 (Ngày 3–4) | Script API 43 TC (part 01 + 02), bộ ghi request/response đã che, tự dọn tài khoản, bug report `TC_080` | Tự chạy `TC_095` trên VS Code, đối chiếu tag trong TC manual, quyết định đánh known issue cho 8 TC do API đổi |
| 4 (Ngày 5) | Script Web 30 TC (part 01–03), Page Object Sign in / Sign up / Dashboard / Profile, bug report `TC_131` | Yêu cầu chạy ẩn vì máy không chịu được cửa sổ trình duyệt. _(Phần tự chạy thử và đọc 11 TC lệch: điền sau)_ |
| 4 (Ngày 7) | Screen Object + fixture Appium, 14 TC Android, 1 E2E, sửa script qua nhiều lượt chạy | Bật và khởi động lại emulator, chạy thử TC 137 và xem report, giới hạn thời gian chạy, chốt 8 TC, chấp nhận mỗi test đạt 1 lần |
| 5 (Ngày 8) | Review toàn bộ `src/`, báo cáo V1–V12 và sửa, chạy lại API, Web và 5 case Android | Đọc danh sách, duyệt sửa hết, đồng ý chuyển mật khẩu sang `.env` và xoá `home.spec` |
| 6 (Ngày 9) | Chạy suite 9 lượt, phân loại lỗi, thêm thử lại khi dựng/dọn dữ liệu, tìm vòng lặp API gây flaky, log bug, sửa lỗi cuộn trên Android | Chốt Android chỉ cần đạt 1 lượt, case đỏ chạy lại riêng. _(Phần đọc ghi nhận: điền sau)_ |
| 8 (Ngày 10–11) | Workflow GitHub Actions, script che bí mật trong report, chạy thử chuỗi lệnh CI và quét report | Tự nhập 6 GitHub Secrets; _(phần tải và đọc report từ CI: điền sau)_ |
| 7 (Ngày 12) | Rà 46 locator Web với DOM thật, đề xuất và sửa `welcomeDescription`, chạy lại `TC_113`, ghi trước/sau | Duyệt sửa 1 locator, yêu cầu chạy lại `TC_113` hai lượt |
| 9 (Ngày 13) | Chạy lại API + Web một lượt cuối, thêm cột Automation và kết quả vào RTM `AUTH`, `BOOK`, đối chiếu 415 REQ và 561 TC bằng script để tìm chỗ đứt chuỗi | _(điền sau khi đã đọc RTM)_ |
| 10 (Ngày 14) | Viết mục số liệu, đổi số luồng, ảnh report; sửa thông tin cũ trong `memories/`; chuyển spec Android vào `src/tests/mobile/book/`; quét bí mật trong repo | _(điền sau khi đã kiểm lần cuối)_ |
