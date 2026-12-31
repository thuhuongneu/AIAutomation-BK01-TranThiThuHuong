# Book Management `BK` (AnhTester) — tổng quan hệ thống

> **Phạm vi BK01:** chỉ **AUTH** (API + Web) và **BOOK** (Android). Module `USER` ([book/user.md](book/user.md)) **ngoài phạm vi** — chỉ để tham khảo. Đề, chỉ tiêu, lịch → [workflow/lich-14-ngay-va-ban-giao.md](../workflow/lich-14-ngay-va-ban-giao.md).

> Cập nhật: 31-12-2026 · Nguồn: [docs/requirements/_book-api/README.md](../../docs/requirements/_book-api/README.md), [docs/testcases/_book-api/README.md](../../docs/testcases/_book-api/README.md), [docs/design-reviews/_book-api/README.md](../../docs/design-reviews/_book-api/README.md) (số liệu đến 20-10-2026)

## Thông tin cố định

| Mục | Giá trị |
|---|---|
| Base URL | `https://book.anhtester.com` — **Production, 1 server duy nhất** |
| Mặt | **API** (OpenAPI 3.0.0, 35 endpoint) · **Android** (app Hybrid Capacitor `book.anhtester.com` 1.0) · **Web** (React, cùng web app mà Android bọc lại). iOS chưa khảo sát |
| Mã | REQ `REQ-BK-<MODULE>-<nn>` · TC `BK_<MODULE>_TC_<3 số>` (chung mọi nền tảng) · DIFF `DIFF-BK-<MODULE>-<nn>` |
| Môi trường | ⚠️ **Đề BK01 (21-12-2026) coi là demo DÙNG CHUNG** (nhiều học viên cùng server) → quy tắc chặt hơn ghi chú cũ "không dùng chung" (14-08-2026): **chỉ ghi/xoá bản ghi do chính phiên tạo** (tiền tố `DATA_PREFIX`), không lấy `id` người khác rồi `PATCH`/`DELETE`, không đổi mật khẩu/cấu hình chung, **API ≤ 3 luồng**, dọn sạch sau mỗi lần chạy. Test BOLA phải tự tạo 2 tài khoản (A, B) |
| Tài khoản test | 2 tài khoản A, B của học viên trong `.env` (🔒 không ghi vào đây); app Android đăng nhập được bằng A (21-12-2026) |
| Vai trò | Hệ thống **không có mô hình vai trò** — mọi người dùng đã đăng nhập ngang quyền (`AMB-BK-01`, thiết kế). Mọi cột *Vai trò khác* trong ma trận phân quyền → không áp dụng |

## Năng lực kiểm thử của QA (không hỏi lại)

Gọi API ✅ (19-09-2026) · **Truy vấn CSDL ❌** (20-09-2026, *"Không cho QA đụng Database"* → kiểm lưu trữ gián tiếp qua API đọc như `GET /api/me`; phần chỉ CSDL mới thấy như xoá mềm/cứng, rác sau huỷ → Dev xác minh) · kiểm tầng tích hợp, xem nhật ký hoạt động: **chưa hỏi**.

## Tiến độ module (9 module, 3 đã có REQ)

| Module | Trạng thái | REQ | TC | File |
|---|---|---|---|---|
| `AUTH` | ✅ 3 mặt | 126 | 210 | [auth.md](book/auth.md) |
| `USER` | ✅ 3 mặt | 131 | 160 | [user.md](book/user.md) |
| `BOOK` | ✅ 3 mặt | 158 | 191 | [book.md](book/book.md) |
| `CAT` `PROMO` `FILE` `ADDR` `SYS` | 🟨 chỉ có catalog endpoint API | — | — | `AMB-BK-04/05/07/09` đã ✅ |
| `DASH` | 🟨 chỉ có màn Android; prefix cấp 19-09-2026 (chỉ có trên app) | — | — | — |

Tổng **415 REQ**, **561 TC**, **0 AMB treo**. TC đã automate và kết quả chạy: [RTM](../../docs/traceability/_book-api/traceability_matrix.md). 19 endpoint chưa sinh REQ (`CAT PROMO FILE ADDR SYS`, dự kiến 100–200 REQ). Thứ tự đề xuất API: `AUTH → USER → BOOK → CAT → PROMO → FILE → ADDR → SYS`.

## Việc còn treo / bẫy

- **Menu web `Database` (`/db-management`)** chưa thuộc module nào, **chưa cấp prefix** → cần `/discover-system` mode ADD. Mặt Web chưa có bản đồ tầng khám phá riêng.
- **Android — mọi thao tác *gửi dữ liệu* đã thử đều lỗi** (Save Profile, Create book, Update user, Save changes), chỉ **Delete** chạy → cần Dev xác minh; các vế "thành công" của tạo/sửa đang `❔` vì bị chặn bởi lỗi này. Chi tiết: [security-findings.md](book/security-findings.md).
- **Chưa kiểm được trên Android:** luồng nhập mật khẩu / tạo tài khoản (agent không làm trên hệ thống thật, chờ tester). `USER` REQ-32→35 viết **theo giả định** (`AMB-BK-USER-22`, TC `@NeedsVerify`).
- Dữ liệu test có thể còn sót: 1 danh mục tên rỗng (từ 800 request API 25-09-2026). Hai bản ghi sót cũ (`auto_web_<timestamp>_b`, sách `Auto BKAPI NoPrice`) đã dọn 20-10-2026.
- AMB đã chốt bằng **quyết định giả lập** `DEMO-AMB-2509` / `2509B` / `2609` / `2010` (dữ liệu dạy học demo, theo yêu cầu user) — không phải quyết định PO thật.

## So thiết kế Figma (Android)

File Figma `hEWOqd9cGxTwZoVOJCg7nM` (page theo module). Lần chạy 20-10-2026: `AUTH` 8/8 khung (DIFF `01→15`, kế tiếp `16`) · `USER` 9/9 (`01→11`, kế tiếp `12`) · `BOOK` 9/9 (`01→11`, kế tiếp `12`). Mỗi module có 1 DIFF High mở. ⚠️ Workflow `/compare-ui-from-figma-design` cần `scripts/design-compare/` — hiện **không có** trong repo ([hiện trạng repo](../toolkit/hien-trang-repo-va-cong-cu.md)).

Bug Book: danh mục riêng `docs/bugs/_book-api/README.md` (mã dùng hậu tố `REQ<số>` khi REQ chưa có TC).
