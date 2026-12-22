# Automation Review — `AUTH` · Web — 21-12-2026

| Thông tin | Nội dung |
|---|---|
| Workflow | `/review-testcases` Mode AUTOMATION (chặng 2 của BK01) |
| Bộ TC | [part_01](../web/parts/part_01_web_dang_nhap.md) · [part_02](../web/parts/part_02_web_dang_ky.md) · [part_03](../web/parts/part_03_web_ho_so.md) — **85 TC** (`BK_AUTH_TC_109` → `193`) |
| Tiêu chí | `skills-rbt-manual-testing/references/automation_criteria.md` |
| Cách chấm | Độc lập, rồi đối chiếu cột có sẵn (mục 4). **Không sửa file TC nào** — chờ duyệt |
| Mốc git trước khi sửa (nếu ghi ngược) | `b22c0ab` |

## 1. Kết quả chấm

| Yes | Partial | No | ❓ |
|---|---|---|---|
| **83** | **2** | 0 | 0 |

**Căn cứ chung:** Expected là chữ trên màn hình / URL / trạng thái phần tử đọc được bằng Playwright (`getByRole`, `getByLabel`, `toHaveURL`); tiền tố dựng bằng API (`/api/register`) hoặc qua UI Sign up; dữ liệu là tài khoản tự tạo (`TK-W` …). Không có CAPTCHA · OTP · email · canvas. Môi trường dùng chung nhưng chỉ thao tác trên dữ liệu mình tạo.

### TC Partial

| TC ID | Automation | Trục chặn | Điều kiện · phần kiểm tay |
|---|---|---|---|
| BK_AUTH_TC_136 | Partial | 2 · chạy lại có cùng kết quả | Bấm `Login account` 2 lần **dưới 1 giây** — phụ thuộc tốc độ phát sự kiện. Automate bằng `dblclick()` và chỉ assert kết quả cuối (vào Dashboard, không báo lỗi); phần "lần bấm thứ hai có tới máy chủ hay không" kiểm tay |
| BK_AUTH_TC_168 | Partial | 2 · chạy lại có cùng kết quả | Như `136` với `Register`; assert qua API `GET /api/me` / số tài khoản trùng email = 1, không assert thứ tự thông báo |

### Lưu ý (vẫn chấm `Yes`)

| TC ID | Ghi chú |
|---|---|
| 134 · 135 | Cần `TK-L` (tắt `Active for login`) — dựng qua UI `User Management` bằng `TK-W`; xoá `TK-L` **trước** `TK-W` (xem index). Làm được bằng script, không cần xin dev |
| 125 | Đo thời gian thông báo tự đóng (≈ 3–4 s, ngưỡng ≤ 10 s) — dùng `expect(...).toBeHidden({timeout: 10000})`, **không** sleep |
| 131 · 154 · 176 · 183 · 190 | `@KnownBug` — vẫn automate, `test.fail` kèm link bug |
| 160 – 164 | Danh sách Division / Ward lấy từ dữ liệu có sẵn của app — assert "có ≥ 1 mục" và hành vi bật/khoá, không assert số lượng |

**⏸️ Hoãn:** 25 TC `@NeedsVerify` — theo quy tắc đề, **chạy thử trước** nên không hoãn.

## 2. Chọn / loại cho đợt automation

Chỉ tiêu Web ≥ 15 → **chọn 30** (ưu tiên Critical · High, luồng cốt lõi, bảo mật, ít phụ thuộc dữ liệu).

### ✅ Chọn — 30 TC

| Nhóm | TC ID | Ghi chú |
|---|---|---|
| Đăng nhập (11) | 112 · 113 · 115 · 116 · 117 · 122 · 123 · 130 · 134 · 137 · 131 | `131` = `@KnownBug` |
| Đăng ký (8) | 144 · 146 · 149 · 150 · 153 · 154 · 157 · 158 | `154` = `@KnownBug` · `144` tạo `TK-W` cho nhóm Hồ sơ |
| Hồ sơ (10) | 172 · 174 · 175 · 176 · 180 · 182 · 184 · 185 · 186 · 188 | `176` = `@KnownBug` · `184` → `186` đi liền nhau |
| E2E Web (1) | 171 | Đăng ký → đăng nhập → đăng xuất → đăng nhập lại |

**`@KnownBug` được chọn (3):** `131` `154` `176`.

### ⏭️ Loại khỏi đợt này — 55 TC (vẫn `Yes` / `Partial`, không phải `No`)

| Nhóm TC | Lý do loại |
|---|---|
| 109 · 110 · 111 · 114 · 141 · 142 · 143 · 173 · 177 | Kiểm hiển thị / điều hướng tĩnh — giá trị thấp hơn các luồng đã chọn; `109` `141` có thể bổ sung nếu còn thời gian |
| 118 · 119 · 120 · 121 · 124 · 125 · 127 · 128 · 133 | Validation phụ / UI Behavior — đã có `116` `117` đại diện |
| 126 · 132 · 129 | Email không phân biệt hoa thường · redirect · giữ phiên — `158` + `130` + `137` đã phủ ý chính |
| 135 · 136 · 168 | `135` cùng setup `TK-L` với `134`; `136` `168` là `Partial` (bấm đúp) — chưa đáng công |
| 138 · 139 · 169 | Chuỗi tấn công (`@NeedsVerify`) — ưu tiên phủ ở tầng API (`TC_068` · `081`) |
| 140 · 165 · 166 · 167 · 170 | Low — bàn phím, con mắt, giữ dữ liệu, Enter, emoji |
| 145 · 147 · 148 · 151 · 152 · 155 · 156 · 159 · 160 – 164 | Sign up: trường phụ, địa chỉ ghép, mật khẩu xác nhận — bổ sung đợt sau nếu còn thời gian |
| 178 · 179 · 181 · 183 · 187 · 189 · 190 · 191 · 192 · 193 | Hồ sơ phụ: validation, Reset, theme — `183` `190` là `@KnownBug` có thể làm thêm để tăng độ phủ lỗi |

> Danh sách loại không phải kết luận "không automate được" mà là **chưa chọn đợt này** (quỹ thời gian Ngày 5–6). Người dùng có thể thêm bớt trước khi duyệt.

## 3. Điều kiện cần chuẩn bị

| # | Điều kiện | Ai cấp | Trạng thái | TC phụ thuộc |
|---|---|---|---|---|
| 1 | Tài khoản test tự tạo + dọn (`TK-W` tạo ở `144`, các TC Hồ sơ dùng fixture riêng để độc lập thứ tự) | QA | ✅ | Mọi TC |
| 2 | `TK-L` (khoá đăng nhập) dựng qua UI User Management | QA | ✅ | `134` |
| 3 | Locator bám `getByRole` / `getByLabel`; nút avatar không có nhãn → bắt theo vị trí tương đối | Dev app | ⏳ chưa có `data-testid` | `112` `113` `115` `137` … |
| 4 | Viewport headed `1600×750`, 5 luồng | QA | ✅ | Mọi TC |

## 4. Đối chiếu cột `Automation` có sẵn

| Có sẵn | Chấm mới | Dòng lệch |
|---|---|---|
| 83 × `Yes` · 2 × `Partial` (136 · 168) | 83 × `Yes` · 2 × `Partial` (136 · 168) | **0** — khớp |

## 5. Thứ tự automate đề xuất

1. `144` → `146` (tạo `TK-W`, đăng nhập ngay) → `112` → `115`
2. Bảo mật / phiên: `130` `137` `134` `182` `188`
3. Validation: `116` `117` `149` `150` `153` `157` `158` `180` `185` `186`
4. `@KnownBug`: `131` `154` `176`
5. E2E: `171`

## 6. Ghi ngược cột

Không đổi ô nào. Kết quả chọn / loại đã ghi vào [index](../TEST_CASES_AUTH_SUMMARY.md) (22-12-2026).
