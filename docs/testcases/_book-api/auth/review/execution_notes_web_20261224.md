# Ghi nhận khi chạy automation — `AUTH` · Web — 24-12-2026

Google Chrome, viewport `1600×750`, `en-US`, **2 luồng** (5 cửa sổ headed làm Chrome crash vì máy hết bộ nhớ: mã `0xC000012D`). Theo yêu cầu người dùng, Web chạy **headless** mặc định (xem cần thì `--headed`).

## 1. Part 01 — đăng nhập · phiên · đăng xuất (11 TC, 13 test)

13/13 chạy đúng dự kiến ở 2 lượt headed và 2 lượt headless liên tiếp. Theo TC: **5 đạt** (`115` `116` `117` `130` `134`) · 1 lỗi đã biết (`131`) · 5 TC lệch do giao diện / API đổi:

| TC ID | Expected của TC | Thực tế 24-12-2026 |
|---|---|---|
| `BK_AUTH_TC_112` | Menu trái `Dashboard · User · Book · Promotion · File · Database` | `Dashboard · User · Book · Category · Promotion` |
| `BK_AUTH_TC_113` | Đoạn chào tiếng Việt `Bạn có thể quản lý…` | Tiếng Anh `You can manage users, books…` |
| `BK_AUTH_TC_122` (a · b · c) | Toast `Invalid password.` | `Invalid email or password.` |
| `BK_AUTH_TC_123` | Toast `User not found.` | `Invalid email or password.` |
| `BK_AUTH_TC_137` | Sau Logout, Local Storage không còn khoá nào | Còn `book-anhtester:cart` (giỏ hàng; token đã xoá) |

Expected **giữ nguyên**. `src/utils/ui-changes.ts` chỉ đánh `test.fail` khi giao diện đúng là hành vi mới ở bảng trên; hành vi khác vẫn làm test đỏ. Đề nghị người phụ trách TC chạy delta hoặc chốt đây là lỗi.

## 1b. Part 02 — đăng ký (9 TC, 14 test)

Hai lượt liên tiếp: 14/14 đạt. `BK_AUTH_TC_154` (a · b) gắn `@KnownBug` nhưng lỗi **không còn tái hiện**: web báo `Name must be at most 191 characters.` từ 192 ký tự (đọc trên trang 24-12-2026). Script giữ tag, không đánh `test.fail`, không mở bug.

## 1c. Part 03 — hồ sơ · đổi mật khẩu (10 TC, 11 test)

Hai lượt headless liên tiếp: 11/11 chạy đúng dự kiến. Theo TC: **4 đạt** (`175` `176` `180` `186`) · 6 TC lệch.

| TC ID | Expected của TC | Thực tế 24-12-2026 |
|---|---|---|
| `BK_AUTH_TC_172` | Dòng định dạng ảnh có `*.svg` | Không còn `*.svg` |
| `BK_AUTH_TC_174` | `PATCH /api/profile` gửi đủ 7 khoá | 5 khoá (không gửi `password`, `password_old` khi không đổi mật khẩu) |
| `BK_AUTH_TC_182` | `Invalid data.` | `Old password is incorrect.` (mật khẩu cũ vẫn dùng được — đúng) |
| `BK_AUTH_TC_184` | `PATCH` rồi `DELETE /api/logout` | Chỉ `PATCH` (trả `requireLogin: true`), web tự về Sign in. Chưa kiểm token cũ có bị thu hồi phía server không |
| `BK_AUTH_TC_185` | `Invalid password.` | `Invalid email or password.` |
| `BK_AUTH_TC_188` | `Email already exists.` | `Email is already in use.` (email không đổi — đúng) |

- `BK_AUTH_TC_176` (a · b) gắn `@KnownBug` nhưng lỗi **không còn tái hiện**: không đánh `test.fail`, không mở bug.
- Sau khi tự đăng xuất do đổi mật khẩu, URL Sign in còn `?redirect=` nên đăng nhập lại sẽ về My Profile. `TC_185` · `186` mở lại `/sign-in` trước khi đăng nhập.
- Đăng xuất từ My Profile: URL Sign in **lúc có lúc không** kèm `?redirect=` (`TC_182` đỏ 1 lần vì vậy trước khi sửa script).

## Tổng Web (30 TC)

18 đạt · 1 lỗi đã biết (`131`) · 11 lệch do giao diện / API đổi.

## 2. Đổi quyền trên `/api/user` ảnh hưởng dữ liệu test

Spec online 24-12-2026: tài khoản chỉ sửa / xoá được **chính nó** (`403` với người khác), không tự khoá được. Tài khoản tạo ra ở trạng thái khoá **không ai xoá được**.

- `BK_AUTH_TC_134` dùng lại **một** tài khoản khoá có sẵn (`LOCKED_USER_EMAIL` / `LOCKED_USER_PASSWORD` trong `.env`), không tạo mới mỗi lượt.
- Tài khoản đó do lần khảo sát 24-12-2026 tạo ra và là bản ghi test còn sót trên server.

## 3. Quan sát khác

- `BK_AUTH_TC_115`: bấm `Logout` khi trang `/book-management` còn đang tải thì request `DELETE /api/logout` có lần kết thúc không có phản hồi (bị huỷ), app vẫn về Sign in. Script chờ trang tải xong rồi mới Logout. Chưa kiểm token phía server có bị thu hồi trong trường hợp đó không.
