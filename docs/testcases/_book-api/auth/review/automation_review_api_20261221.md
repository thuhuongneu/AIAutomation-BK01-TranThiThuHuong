# Automation Review — `AUTH` · API — 21-12-2026

| Thông tin | Nội dung |
|---|---|
| Workflow | `/review-testcases` Mode AUTOMATION (chặng 2 của BK01) |
| Bộ TC | [part_01](../api/parts/part_01_api_dang_ky_dang_nhap.md) · [part_02](../api/parts/part_02_api_phien_ho_so.md) — **50 TC** (`BK_AUTH_TC_059` → `108`) |
| Tiêu chí | `skills-rbt-manual-testing/references/automation_criteria.md` — 3 trục, lấy mức thấp nhất |
| Cách chấm | Độc lập, bỏ qua cột `Automation` có sẵn rồi mới đối chiếu (mục 4). **Không sửa file TC nào** — chờ duyệt mới ghi ngược cột |
| Mốc git trước khi sửa (nếu ghi ngược) | `b22c0ab` |

## 1. Kết quả chấm

| Yes | Partial | No | ❓ Chưa chấm được |
|---|---|---|---|
| **50** | 0 | 0 | 0 |

**Căn cứ chung (cả 50 TC):** `Auto Type = API`, Expected đều là mã HTTP · header · JSON nguyên văn (Trục 2 mục 1 ✅); tiền tố dựng được bằng `POST /api/register` + token chính chủ (mục 2 ✅); dùng tài khoản tự tạo, dọn bằng `DELETE /api/user/{id}` (mục 4 ✅); không dính CAPTCHA / OTP / email / thanh toán (Trục 1 ✅).

**⏸️ Hoãn:** 18 TC `@NeedsVerify` + 2 TC `@PendingAMB`. Theo quy tắc cứng của đề: `@NeedsVerify` **chạy thử trước**, lệch thì ghi nhận theo `/analyze-test-report`, không đổi Expected — nên **không hoãn**, cột vẫn `Yes`.
`TC_062` · `TC_075`: `AMB-BK-AUTH-03` đã chốt là **lỗi** (F-19) → xử lý như `@KnownBug`, Expected giữ nguyên.

## 2. Chọn / loại cho đợt automation

Chỉ tiêu API ≥ 25, ưu tiên High → **chọn 43** (toàn bộ Critical + High), loại 7 (Medium).

### ✅ Chọn — 43 TC

| Nhóm | TC ID | Ghi chú |
|---|---|---|
| Smoke · Critical (6) | 059 · 069 · 082 · 086 · 091 · 106 | Chạy đầu mỗi build |
| Đăng ký — kiểm dữ liệu (8) | 061 · 063 · 064 · 065 · 066 · 067 · 068 · 062 | `062` = `@KnownBug` |
| Đăng nhập (10) | 071 · 073 · 074 · 075 · 076 · 077 · 078 · 080 · 081 · 107 | `075`, `080` = `@KnownBug` |
| Làm mới token · đăng xuất (7) | 083 · 084 · 085 · 108 · 088 · 089 · 090 | `090` = `@KnownBug` |
| Thông tin người dùng (7) | 092 · 093 · 094 · 095 · 096 · 097 · 100 | `GET /api/me` · cập nhật hồ sơ chưa token |
| Hồ sơ · đổi mật khẩu (5) | 098 · 099 · 102 · 103 · 104 | Cả 5 = `@KnownBug` (đổi tên / mật khẩu qua hồ sơ đang lỗi) |

> Tổng: 6 + 8 + 10 + 7 + 7 + 5 = **43** (6 Critical + 37 High).

**`@KnownBug` / chờ AMB được chọn (9):** `062` `075` `080` `090` `098` `099` `102` `103` `104` — vượt chỉ tiêu "xử lý đúng ≥ 2 TC `@KnownBug`" (cần có `BK_AUTH_TC_062` và `BK_AUTH_TC_075`). Cách làm: `test.fail()` + annotation `issue` trỏ `docs/bugs/_book-api/`, Expected giữ nguyên, không tính vào pass rate.

### ⏭️ Loại khỏi đợt này — 7 TC (vẫn `Yes`, không phải `No`)

| TC ID | Priority | Lý do loại |
|---|---|---|
| BK_AUTH_TC_060 · 070 | Medium | Kiểm 3 content-type; biến thể `multipart` / `form-urlencoded` chưa gọi thật — ROI thấp so với công dựng |
| BK_AUTH_TC_072 | Medium | Email không phân biệt hoa thường khi đăng nhập — đã có `066` (cùng quy tắc ở đăng ký) |
| BK_AUTH_TC_079 | Medium | Cookie `accessToken` = body — hệ quả của `069` + `080` |
| BK_AUTH_TC_087 | Medium | Cookie xoá khi đăng xuất — phụ thuộc trình duyệt, API chỉ kiểm header `Set-Cookie` |
| BK_AUTH_TC_101 | Medium | Email sai định dạng khi sửa hồ sơ — hồ sơ đang lỗi (cùng nhóm `098`) |
| BK_AUTH_TC_105 | Medium | Hình dạng body lỗi `msg + fields` — đã được assert ở `061` · `063` · `076` |

Nếu còn thời gian sau Ngày 9, bổ sung 7 TC này (không cần dựng thêm hạ tầng).

## 3. Điều kiện cần chuẩn bị

| # | Điều kiện | Ai cấp | Trạng thái | TC phụ thuộc |
|---|---|---|---|---|
| 1 | 2 tài khoản `userA` · `userB` do **chính lượt chạy** đăng ký (không dùng `user@example.com`) + dọn bằng token chính chủ | QA | ✅ Có (`.env` có A/B; fixture sẽ tự tạo thêm tài khoản tạm) | Mọi TC |
| 2 | Giới hạn **3 luồng** cho project API (server dùng chung) | QA | ✅ `API_WORKERS=3` | Mọi TC |
| 3 | `TC_075`: chạy **đúng 1 lần mỗi lượt** — mỗi lần là một lần đăng nhập sai vào tài khoản không do QA sở hữu | QA | ✅ Cấu hình `retries: 0` riêng cho TC này | `075` |

## 4. Đối chiếu cột `Automation` có sẵn

| Có sẵn | Chấm mới | Dòng lệch |
|---|---|---|
| 50 × `Yes` | 50 × `Yes` | **0** — khớp |

## 5. Thứ tự automate đề xuất

1. Smoke · Critical: `059` `069` `106` → `082` `086` `091`
2. Đăng ký / đăng nhập có nhiều biến thể (một test tham số hoá): `064` `066` `068` `077` `081`
3. Bảo mật: `067` `071` `078` `084` `085` `096` `097`
4. `@KnownBug` (viết đúng Expected, đánh `test.fail`): `062` `075` `080` `090` `098` `099` `102` `103` `104`

## 6. Ghi ngược cột

Cột `Automation` đã đúng `Yes`, không đổi ô nào. Kết quả chọn / loại đã ghi vào mục *Đối soát cột Automation* của [index](../TEST_CASES_AUTH_SUMMARY.md) (22-12-2026, theo yêu cầu bổ sung phần thiếu).
