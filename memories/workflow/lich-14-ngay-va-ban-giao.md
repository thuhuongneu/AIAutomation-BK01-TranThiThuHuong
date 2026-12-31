# Đề BK01 và lịch 14 ngày

> Cập nhật: 31-12-2026 · Nguồn: file Excel *Đăng ký dự án cuối khoá…* (chuẩn) + Word *Dự Án Cuối Khóa AI* — nằm **ngoài repo** ở `D:\AI_Testing_Automation_Course\`. Lệch nhau → tin Excel.

## Đề

Gói **BK01**: module chính **AUTH** (API + Web), module phụ **BOOK** (Android/Appium). TC đầu vào: API AUTH 50 · Web AUTH 85 · Android BOOK 55. Chỉ tiêu: API ≥ 25 · Web ≥ 15 · Android ≥ 8 · ≥ 1 E2E · xử lý đúng ≥ 2 `@KnownBug`. Đạt chứng chỉ ≥ 70/100, xuất sắc ≥ 90; vi phạm 1 điều kiện bắt buộc = chưa đạt dù đủ điểm.

Bắt đầu **21-12-2026** (Ngày 1) → nộp cuối **Ngày 14 (03-01-2027)**. Link GitHub dán vào sheet *Thông tin học viên đăng ký*.

## Thang điểm (100)

| Chặng | Điểm | Ngày |
|---|---|---|
| 0 Kit · 1 Memories | 5 + 5 | 1 |
| 2 Chọn case | 5 | 2 |
| 3 Framework | 20 | 2 |
| 4 Script (API ≥25, Web ≥15, Android ≥8, E2E) | 20 | 3–7 |
| 5 Review code | 5 | 8 |
| 6 Chạy & xử lý đỏ | 10 | 9 |
| 8 Report + CI | 15 | 10–11 |
| 7 Bảo trì | 5 | 12 |
| 9 Truy vết RTM | 5 | 13 |
| 10 README & nộp | 5 | 14 |
| Điểm cộng (tối đa +10) | Android trên CI +4 · Slack/Telegram +3 · Xray/Jira +2 · đa trình duyệt +1 | |

## Mốc kiểm tra

Hết N2: framework chạy 1 lệnh · hết N7: đủ API 25 + Web 15 + Android 8 + 1 E2E · hết N11: CI xanh · hết N14: nộp. **Trễ thì giảm TC dư ở API/Web, đừng bỏ CI/report** (chiếm nhiều điểm).

## Tiến độ

| Ngày | Trạng thái |
|---|---|
| 0 | ✅ Repo + `.env` (2 tài khoản A/B, đã đăng nhập thử trên app) + app Android cài trên emulator `Pixel_9` |
| 1 | ✅ Dọn CRM, custom `CLAUDE.md`/`.claude`, dựng `memories/` — commit `55c202b` · `b22c0ab`, đã push |
| 2 | ✅ Chặng 2 chọn case + chặng 3 framework (đã bổ sung theo mục G/H, `npm test` xanh 2 lần) — commit `chặng 2: chọn case` · `chặng 3: framework` |
| 3–4 | ✅ API 43 TC đã viết (23-12-2026): 34 đạt, 1 known bug (TC_080), 8 TC lệch do API đổi đã đánh known issue (người dùng chốt) |
| 5 | ✅ Web 30 TC (24-12-2026): 18 đạt, 1 known bug (TC_131), 11 lệch đánh known issue theo quy ước đã chốt ở API, commit theo part |
| 7 | ✅ Android 8/8 + E2E đạt (mỗi test 1 lần) — commit `chặng 4: script android + e2e`, đã push |
| 8 | ✅ Chặng 5 (29-12-2026): đã sửa V1–V12, đã commit (`automation_code_review_20261229.md` mục 7). Chưa chạy lại TC 144/146/167/188 |
| 9 | ✅ Chặng 6 (30-12-2026): API 73/73 + Web 38/38 đạt 2 lượt liên tiếp; Android 8/8 + E2E đạt 1 lượt (người dùng chốt Android chỉ cần 1 lượt vì máy đơ); đã chạy `/analyze-flaky-tests` |
| 10–11 | ✅ (30-12-2026) Report + CI xanh, đã push; report sống trên GitHub Pages; ảnh report Android trong README |
| 12 | ✅ Chặng 7 (31-12-2026): `/heal-locators` sửa `DashboardPage.welcomeDescription`, ghi ở `auth/review/maintenance_locator_20261231.md`. Locator Android chưa rà |
| 13 | ✅ Chặng 9 (31-12-2026): RTM `auth`, `book` có cột Automation + kết quả lần chạy cuối; chuỗi REQ → TC → script → kết quả → bug không đứt |
| 14 | ✅ Chặng 10 (31-12-2026): README đủ mục, rà lại `memories/`. **Người dùng còn phải làm:** điền các ô "điền sau" ở README, dán link GitHub vào sheet trước hết 03-01-2027 |

## Việc phải tự người dùng làm (agent không làm thay)

Nhập GitHub Secrets (tài khoản A/B) · đẩy lên `main` và kiểm CI xanh · bật emulator/thiết bị khi chạy Appium · kiểm cuối repo public, không có `.env`/token · dán link vào sheet.

## Commit theo chặng

Mỗi chặng 1 commit có tên rõ (`chặng 0: kit`, `chặng 1: memories`, …). Chỉ commit khi người dùng yêu cầu; **không** `git pull/checkout/merge/rebase/reset` (xem [user/uu-tien-lam-viec.md](../user/uu-tien-lam-viec.md)).
