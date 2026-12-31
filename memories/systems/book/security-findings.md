# Book `BK` — phát hiện bảo mật & lỗi chung đã kiểm chứng

> Cập nhật: 31-12-2026 · Nguồn: [requirements/_book-api/README.md mục 4](../../../docs/requirements/_book-api/README.md) và `_discovery/api_map.md` mục 3 (đã kiểm chứng bằng **gọi thật**, không suy từ spec). Chi tiết + bằng chứng ở nguồn.

> **Chạy automation 23 → 31-12-2026:** `F-03` còn (bug `BUG_auth_1798022829_TC080`); `F-16`, `F-17`, `F-19` **không còn tái hiện**. Các mã khác chưa kiểm lại. Bảng dưới giữ mô tả lúc phát hiện.

> Spec ≠ hành vi: Swagger khai `403`/`required` không có nghĩa hệ thống làm vậy — luôn gọi thật kiểm chứng. Lệch → REQ theo spec + `AMB` 🔴 ghi cả hai.

| Mã | Mức | Tóm tắt |
|---|---|---|
| F-01 | 🔴 | `GET /api/user` công khai → lộ email/phone/address toàn bộ user (**nhưng là cố ý** — `AMB-BK-02`) |
| F-02 | 🔴 | Không có phân quyền — user mới xoá/sửa được user khác, tạo được sách (thiết kế — `AMB-BK-01`) |
| F-03 | 🔴 | Cookie `accessToken` thiếu `HttpOnly`/`Secure`/`SameSite` |
| F-16 | 🔴 | `PATCH /api/profile` mọi body đều 422 (web thành công với body đủ khoá) |
| F-17 | 🔴 | Đăng xuất không thu hồi refresh token phía server |
| F-32 | 🔴 | `GET /api/user?search=` công khai nhận điều kiện lọc trên trường nội bộ — **cần Dev xác minh** |
| F-35 | 🔴 | `currentPrice` sách mới áp **mọi khuyến mãi hiệu lực toàn hệ thống** → âm (gốc của giá âm trên web) |
| F-04 · 05 · 06 · 07 | 🟠 | `price` âm · `categories` không tồn tại vẫn tạo sách · xoá user làm sách mồ côi (`auth: null`) · `POST /api/user` gán mật khẩu mặc định đoán được |
| F-18 · 19 · 20 · 23 | 🟠 | Refresh token không xoay vòng · thiếu `email` → default `user@example.com` · login lộ email đã đăng ký (400 vs 404) · access token vẫn dùng sau logout |
| F-33 · 34 · 36 · 37 · 42 · 45 | 🟠 | Body 400 lộ đường dẫn máy chủ · sửa user không thu hồi refresh token · sửa giá không tính lại giá bán · sửa danh mục cộng dồn · giới hạn cột 191 · giá số lẻ bị cắt |
| F-38 · 39 · 40 · 41 · 43 · 44 · 46 | 🟡 | Xem `api_map.md` mục 3.3c |

## Lỗi Android chung (20-10-2026)

Mọi thao tác **gửi dữ liệu** đã thử đều lỗi (Save Profile, Create book, Update user, Save changes); **Delete** chạy. Thêm: lỗi validation dính giữa các hộp thoại User · tab User/Book không về danh sách từ màn con (`AMB-BK-12`). Cần Dev xác minh.

Bug cho F-01…F-07: `/create-bug-report` → `docs/bugs/_book-api/<module>/`.
