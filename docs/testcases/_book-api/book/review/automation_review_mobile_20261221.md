# Automation Review — `BOOK` · Android — 21-12-2026

| Thông tin | Nội dung |
|---|---|
| Workflow | `/review-testcases` Mode AUTOMATION (chặng 2 của BK01) |
| Bộ TC | [part_01](../mobile/parts/part_01_mobile_danh_sach.md) · [part_02](../mobile/parts/part_02_mobile_tao_sua_xoa.md) — **56 dòng TC** (`BK_BOOK_TC_136` → `191`) |
| Tiêu chí | `skills-rbt-manual-testing/references/automation_criteria.md` + `appium_rules.md` (mục BK01) |
| Cách chấm | Độc lập, rồi đối chiếu cột có sẵn (mục 4). **Không sửa file TC nào** — chờ duyệt |
| Mốc git trước khi sửa (nếu ghi ngược) | `b22c0ab` |

> ⚠️ Đề ghi 55 TC; file thực có **56 dòng** (dải `136` → `191` liên tục). Báo cáo theo số thực.

## 1. Kết quả chấm

| Yes | Partial | No | ❓ |
|---|---|---|---|
| **51** | **5** | 0 | 0 |

**Căn cứ chung:** app Hybrid Capacitor chỉ có context `NATIVE_APP` → locator `accessibility id` / `UiSelector`, chờ theo điều kiện (`waitForDisplayed`, `waitUntil`); tiền tố dựng bằng **API** (sách `SM-A` · `SM-C`… tạo qua `POST /api/book`, theo quy tắc: tạo sách trên app đang lỗi `REQ-BK-BOOK-147` · `155`); app chỉ dùng để **đọc / lọc / sắp xếp / xem**.

### TC Partial

| TC ID | Automation | Trục chặn | Điều kiện · phần kiểm tay |
|---|---|---|---|
| BK_BOOK_TC_141 | Partial | 1 · Expected cần mắt | Công tắc `Available book` — thuộc tính `checked` luôn `false` (`RISK-BK-BOOK-09`): chỉ so ảnh / màu nền. Assert bằng ảnh chụp vùng công tắc, kiểm tay phần "núm bên phải" |
| BK_BOOK_TC_142 | Partial | 1 · hộp thoại hệ thống | Trình chọn ảnh của Android — giao diện khác theo phiên bản OS (AVD API 37 preview). Cần đẩy ảnh bằng `adb push` + thao tác UiAutomator ngoài app; xác minh lại khi chọn AVD API 34/35 |
| BK_BOOK_TC_184 | Partial | 2 · dữ liệu người khác | Biến thể `b` (sách > 7 ngày) dựa vào sách có sẵn của người khác trên production — không dựng được; biến thể `a` (sách mới) Yes |
| BK_BOOK_TC_185 | Partial | 2 · chạy lại có cùng kết quả | Danh sách khuyến mãi phụ thuộc dữ liệu hệ thống (số `<N>`, `Rows per page`) — assert cấu trúc, không assert số |
| BK_BOOK_TC_191 | Partial | 2 · phụ thuộc thiết bị | Bàn phím ảo che / không che ô nhập phụ thuộc kích thước màn hình AVD — assert ô `Regular price` nằm trên bàn phím nếu đọc được `bounds`, phần "bàn phím số" kiểm tay |

### Lưu ý (vẫn chấm `Yes`)

| TC ID | Ghi chú |
|---|---|
| 179 | Mất mạng — `mobile: setConnectivity` (điều kiện đã có, ghi ở index mục điều kiện #2) |
| 180 | Xoay ngang / dọc — `driver.setOrientation('LANDSCAPE')` |
| 186 | `viewCount` tăng đúng 1 — dùng `SM-A` **tự tạo** qua API, đối chiếu `GET /api/book?search=` trước/sau; không bị người khác làm tăng |
| 187 | `SM-C` sách mồ côi: tạo user phụ → tạo sách → xoá user (qua API) |
| 143 · 162 · 173 · 175 · 176 · 177 · 187 | `@KnownBug` (7) — vẫn automate, `test.fail` kèm link bug trong `docs/bugs/_book-api/` |

**⏸️ Hoãn:** 7 TC `@NeedsVerify` — theo quy tắc đề, **chạy thử trước** nên không hoãn.

⚠️ **Rủi ro môi trường:** AVD hiện là API 37.2 (Android 17 preview) — UiAutomator2 có thể không tương thích. Nếu khảo sát Ngày 7 lỗi lạ → tạo AVD API 34/35 (Pixel 8, Google APIs).

## 2. Chọn / loại cho đợt automation

Chỉ tiêu Android ≥ 8 → **chọn 15** (Critical · High, luồng đọc · lọc · sắp xếp · quyền khách, không phụ thuộc tạo sách trên app).

### ✅ Chọn — 15 TC

| Nhóm | TC ID | Ghi chú |
|---|---|---|
| Danh sách · thẻ sách (4) | 136 · 137 · 138 · 144 | Smoke — `144` chi tiết sách |
| Khách chưa đăng nhập (2) | 181 · 182 | `182` kiểm quyền: không thấy nút New book / bút / ⚙ |
| Sắp xếp · lọc · tìm (5) | 161 · 162 · 167 · 170 · 173 | `162` · `173` = `@KnownBug` |
| Xoá · bền vững (3) | 146 · 188 · 189 | `146` Cancel xoá · `188` xoá thật sách **tự tạo qua API** · `189` đưa app xuống nền |
| Mất mạng (1) | 179 | `setConnectivity` |

**`@KnownBug` được chọn:** `162` `173`. Có thể thêm `143` (tạo sách trên Android — lỗi 4/4) nếu cần tăng số TC xử lý bug.

### ⏭️ Loại khỏi đợt này — 41 TC (không phải `No`)

| Nhóm TC | Lý do loại |
|---|---|
| 140 · 145 · 147 · 148 · 149 · 150 · 151 · 152 · 153 · 154 · 155 · 156 · 157 · 158 · 159 · 174 · 190 | **Form tạo / sửa sách** — tạo & lưu trên app đang lỗi (`REQ-BK-BOOK-147` · `155`); phần validation làm được nhưng chuyển sang đợt sau |
| 141 · 142 · 184 · 185 · 191 | `Partial` — nêu ở mục 1 |
| 143 · 175 · 176 · 177 · 187 | `@KnownBug` ở form tạo / sửa — chưa cần để đủ chỉ tiêu bug |
| 139 · 160 · 163 · 164 · 165 · 166 · 168 · 169 · 171 · 172 · 178 · 180 · 183 · 186 | Menu sort · lọc giá · cuộn vô hạn · hoa thường · xoay màn hình · view count — phụ trợ hoặc cần thêm công dựng cuộn / API; có thể bổ sung |

> Phân bổ chi tiết bám danh sách 41 ID đầy đủ: `139 140 141 142 143 145 147 148 149 150 151 152 153 154 155 156 157 158 159 160 163 164 165 166 168 169 171 172 174 175 176 177 178 180 183 184 185 186 187 190 191`. Ba nhóm trên chỉ gom theo lý do chính — TC có thể thuộc nhiều lý do.

## 3. Điều kiện cần chuẩn bị

| # | Điều kiện | Ai cấp | Trạng thái | TC phụ thuộc |
|---|---|---|---|---|
| 1 | Tạo / xoá sách qua API (`POST` · `DELETE /api/book`) với tài khoản A — sách mang `DATA_PREFIX` | QA | ✅ | `144` `161` `162` `167` `170` `173` `186` `188` |
| 2 | Emulator Android chạy ổn định, `ANDROID_DEVICE_NAME` · `ANDROID_APP_PACKAGE` trong `.env` | QA | ⏳ chưa điền (`emulator-5554` · `com.anhtester.book`) | Mọi TC |
| 3 | Appium server + UiAutomator2 driver (cài trong project hoặc global) | QA | ⏳ chưa dựng — làm ở Ngày 7 | Mọi TC |
| 4 | `content-desc` cho nút avatar / nút mắt / ⚙ | Dev app | ⏳ chưa có — bắt theo quan hệ với phần tử khác | `136` `182` … |
| 5 | AVD tương thích UiAutomator2 (API 34/35) | QA | ⚠️ AVD hiện API 37 preview | Mọi TC |

## 4. Đối chiếu cột `Automation` có sẵn

| Có sẵn | Chấm mới | Dòng lệch |
|---|---|---|
| 55 × `Yes` · 1 × `Partial` (141) | 51 × `Yes` · 5 × `Partial` (141 · 142 · 184 · 185 · 191) | **4** — `142` `184` `185` `191`: `Yes` → `Partial` |

## 5. Thứ tự automate đề xuất

1. Smoke: `136` `137` `138` `144` `181`
2. Quyền / bền vững: `182` `146` `188` `189` `179`
3. Sắp xếp · lọc · tìm: `161` `167` `170`
4. `@KnownBug`: `162` `173`

## 6. Ghi ngược cột

Đã ghi 22-12-2026 (theo yêu cầu bổ sung phần thiếu): `142` `184` `185` `191` đổi `Yes` → `Partial`; mục chọn / loại nằm ở [index](../TEST_CASES_BOOK_SUMMARY.md). Mốc git trước khi sửa: `b22c0ab`.
