# Ma Trận Truy Vết (RTM) — AnhTester Book Management (`BK`) · Tổng hợp

> **Tóm tắt:** 415/415 REQ đã có TC (100%) · 0 cặp REQ × nền tảng chưa có TC đúng nền tảng · **87/561 TC có script automation** (gói BK01: API 43 · Web 30 · Android 14, thêm 1 E2E) · kết quả gần nhất: 59 đạt · 2 lỗi đã biết · 22 lệch Expected · 4 chưa ổn định · **chỉ 3/9 module** nằm trong RTM này

| Thông tin | Nội dung |
|---|---|
| Ngày cập nhật | 31-12-2026 |
| Lần sinh gần nhất | `auth, book` — cập nhật cột Automation + kết quả lần chạy cuối; `user` giữ nguyên dòng cũ (ngoài gói BK01) |
| Mốc git | `98c1a05` — từng module có mốc riêng ở Bản đồ tài liệu |
| Phạm vi | Namespace `_book-api` — hệ thống duy nhất của repo |
| Nguồn đã quét | Automation: `src/tests/` · Checklist: chưa có · Kết quả chạy: API + Web 31-12-2026 11:24, Android 25 → 30-12-2026 (mới nhất của từng TC) · CI [98c1a05](https://github.com/thuhuongneu/AIAutomation-BK01-TranThiThuHuong/actions/runs/52900318711) · Bug: [danh mục bug](../../bugs/_book-api/README.md) (7 bug đang mở) |

## ⬛ Ngoài tầm nhìn của RTM — đọc trước mọi con số

| Nhóm | Số module | Module | Ý nghĩa |
|---|:-:|---|---|
| ⬜ Chưa khảo sát | 6 | `CAT` · `PROMO` · `FILE` · `ADDR` · `SYS` · `DASH` | Mới lập bản đồ (🟨), chưa có REQ — 19 endpoint API + 4 màn hình Android **không xuất hiện** trong mọi % (dự kiến 100 – 200 REQ) |
| 📐 Phủ theo giả định | — | `USER` REQ-32 → 35 (vế Android) | Khai Android theo `AMB-BK-USER-22`, TC `@NeedsVerify` — **được tính** là đã phủ trong Platform Coverage nhưng **chưa kiểm chứng** trên app |
| ⛔ Bị chặn bởi lỗi | — | `USER` REQ-37 → 40 · `BOOK` REQ-39 · 40 · 46 · 47 · 52 (vế Android) | Không khai Android vì tạo / sửa trên app đang lỗi (REQ-BK-USER-129 · BOOK-147 · 155) — **không** nằm trong mẫu số Platform Coverage |
| 📄 Có REQ, chưa có TC | 0 | — | — |
| 🕓 Chưa sinh RTM | 0 | — | — |
| 📱 Nền tảng chưa khảo sát | — | iOS (cả 3 module) | Không có REQ / TC iOS — máy khảo sát là Windows |

## 1. Độ phủ theo module

| Module | REQ trong phạm vi | Requirement Coverage | Platform Coverage (cặp) | TC | Automation | Lần chạy gần nhất |
|---|:-:|---|---|:-:|---|---|
| **Xác thực & Phiên** `AUTH` | 126 | `▰▰▰▰▰` 126/126 | `▰▰▰▰▰` 182/182 | 210 | `▰▰▱▱▱` 73/210 | ✅ 52 · ❌ 2 🐞 · 🔶 19 |
| **Người dùng** `USER` | 131 | `▰▰▰▰▰` 131/131 | `▰▰▰▰▰` 173/173 | 160 | `▱▱▱▱▱` 0/160 | — chưa chạy (ngoài gói BK01) |
| **Sách** `BOOK` | 158 | `▰▰▰▰▰` 158/158 | `▰▰▰▰▰` 204/204 | 191 | `▱▱▱▱▱` 14/191 | ✅ 7 · 🔶 3 · ⚠️ 4 |
| **Tổng** | **415** | `▰▰▰▰▰` **415/415** | `▰▰▰▰▰` **559/559** | **561** | `▰▱▱▱▱` **87/561** | ✅ 59 · ❌ 2 🐞 · 🔶 22 · ⚠️ 4 |

> Kết quả: `✅` đúng Expected · `❌ 🐞` lỗi đã biết, bug đang mở · `🔶` lệch Expected do API / giao diện đổi, đã ghi nhận, Expected giữ nguyên · `⚠️` script chưa ổn định. `❌ 🐞` và `🔶` **không** được tính là đạt và không nằm trong mẫu số pass rate.

## 2. Việc cần làm — gộp mọi module, xếp theo mức nghiêm trọng

| # | Việc | Module | Số lượng | Command |
|:-:|---|---|:-:|---|
| 1 | 🔶 Chốt TC lệch Expected do API / giao diện đổi | `AUTH` · `BOOK` | 22 TC | PO / người phụ trách TC chốt → `/update-testcases-from-impact` hoặc `/create-bug-report` |
| 2 | ❌ 🐞 Retest TC lỗi đã biết khi Dev báo sửa | `AUTH` | 2 TC | `/retest-fixed-bugs` |
| 3 | ⚠️ Ổn định script Android | `BOOK` | 4 TC | `/run-and-fix-tests` |
| 4 | ▶️ Chạy TC chưa có script (chạy tay) | `AUTH` · `USER` · `BOOK` | 474 TC | `/execute-test-cases` |
| 5 | 🟡 Automate TC Critical/High `Automation = Yes` (đợt sau) | `AUTH` · `USER` · `BOOK` | 218 TC | `/generate-automation-from-testcases` |

## Bản đồ tài liệu

| Module | File RTM | Ngày sinh | Mốc git |
|---|---|---|---|
| `AUTH` | [auth/traceability_matrix_auth.md](auth/traceability_matrix_auth.md) | 31-12-2026 | `98c1a05` |
| `USER` | [user/traceability_matrix_user.md](user/traceability_matrix_user.md) | 20-10-2026 10:48 | `ed6525b` |
| `BOOK` | [book/traceability_matrix_book.md](book/traceability_matrix_book.md) | 31-12-2026 | `98c1a05` |
| `CAT` | — chưa có REQ | — | — |
| `PROMO` | — chưa có REQ | — | — |
| `FILE` | — chưa có REQ | — | — |
| `ADDR` | — chưa có REQ | — | — |
| `SYS` | — chưa có REQ | — | — |
| `DASH` | — chưa có REQ | — | — |
