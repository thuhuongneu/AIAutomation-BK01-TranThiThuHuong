# Nguồn TC và quy tắc xử lý TC

> Cập nhật: 31-12-2026 · Nguồn: `docs/testcases/_book-api/README.md` + đề BK01

## Bộ TC của gói BK01 (đầu vào, KHÔNG sửa)

| Nền tảng | Thư mục | TC | Ghi chú |
|---|---|---|---|
| API AUTH | `docs/testcases/_book-api/auth/api/parts/` | 50 | 43 High, 7 `@KnownBug` |
| Web AUTH | `docs/testcases/_book-api/auth/web/parts/` | 85 | 46 High, 5 `@KnownBug` |
| Android BOOK | `docs/testcases/_book-api/book/mobile/parts/` | 55 | 28 Critical/High, 7 `@KnownBug` |

Kèm `TEST_CASES_AUTH_SUMMARY.md`, `TEST_CASES_BOOK_SUMMARY.md` và requirements cùng module. Mã: TC `BK_<MODULE>_TC_<nnn>` · REQ `REQ-BK-<MODULE>-<nn>`.

## Quy tắc (từ đề — vi phạm là mất điểm/không đạt)

1. **Giữ nguyên TC ID** → gắn label `testId`. Không tự đặt mã mới.
2. **Không sửa Expected/bước.** TC thấy sai → ghi vào báo cáo review (`/review-testcases` mode REVIEW), không tự sửa cho khớp app.
3. **`@KnownBug`:** automate đúng Expected + đánh dấu known issue (`test.fail`/`@Issue`) + link bug; **không sửa assert cho xanh**, không tính pass rate. Cần ≥ 2 TC xử lý đúng (ưu tiên trong nhóm 7 TC bug API).
4. **`BK_AUTH_TC_062`, `BK_AUTH_TC_075`:** coi như `@KnownBug` lỗi **F-19** (chờ áp `DEMO-AMB-2509`), Expected giữ nguyên.
5. **`@NeedsVerify`:** chạy thử trước; lệch → ghi theo `/analyze-test-report`, không đổi Expected.
6. Chọn/loại TC bằng `/review-testcases` mode **AUTOMATION**; mỗi TC loại phải có lý do (cần quan sát thủ công, bị chặn bởi lỗi Android, `@KnownBug`…). Chỉ thêm **cột Automation** vào index TC.

## Ưu tiên khi chọn

API ≥ 25 (ưu tiên High; nhóm đăng ký, đăng nhập, refresh, hồ sơ, đổi mật khẩu, đăng xuất, + quyền sở hữu A↔B) · Web ≥ 15 (đăng ký, đăng nhập đúng/sai, hồ sơ, đổi mật khẩu, đăng xuất) · Android ≥ 8 (danh sách, lọc danh mục, sắp xếp giá, chi tiết — **không** tạo/lưu sách vì app lỗi).

## Kết quả chọn / loại (Ngày 2 — 21-12-2026, đã ghi vào index)

Báo cáo: `docs/testcases/_book-api/auth/review/automation_review_{api,web}_20261221.md` · `docs/testcases/_book-api/book/review/automation_review_mobile_20261221.md`.

| Nền tảng | Tổng TC | Chấm Yes / Partial / No | Chọn đợt này | Chỉ tiêu |
|---|---|---|---|---|
| API (AUTH) | 50 | 50 / 0 / 0 | **43** (toàn bộ Critical + High); loại 7 Medium | ≥ 25 |
| Web (AUTH) | 85 | 83 / 2 / 0 (Partial: 136, 168) | **30** (gồm E2E web `TC_171`); loại 55 | ≥ 15 |
| Android (BOOK) | **56 dòng** (đề ghi 55) | 51 / 5 / 0 (Partial: 141, 142, 184, 185, 191) | **15**; loại 41 | ≥ 8 |

- `@KnownBug` được chọn: API `062 075 080 090 098 099 102 103 104` · Web `131 154 176` · Android `162 173`.
- Lệch với cột có sẵn: chỉ Android — 4 TC (`142 184 185 191`) Yes → Partial. **Đã ghi ngược 22-12-2026** cùng mục chọn / loại trong 2 index TC (mốc git trước khi sửa: `b22c0ab`).
- **Kết quả sau khi viết script:** từng TC, lần chạy cuối, bug nằm ở [RTM](../../docs/traceability/_book-api/traceability_matrix.md) — nguồn duy nhất, không chép số vào đây. TC lệch Expected do API / giao diện đổi: đánh known issue, giữ Expected, không tính vào pass rate (người dùng chốt 23-12-2026).
- `@NeedsVerify` không hoãn — chạy thử trước theo quy tắc cứng của đề.
- E2E liên nền tảng (`E2E_BK_01`, không phải TC trong bộ được cấp): đăng ký API (`106`) → đăng nhập Web (`112`) → tạo sách qua API → hiện trên Android (`BK_BOOK_TC_137`).
