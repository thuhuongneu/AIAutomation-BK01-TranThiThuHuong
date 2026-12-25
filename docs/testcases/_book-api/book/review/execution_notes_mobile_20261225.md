# Ghi nhận khi chạy TC BOOK · Android — 25-12-2026

Môi trường: emulator `Pixel_9` (API 37), app `com.anhtester.book` 1.0.0, server dùng chung. Expected của TC **giữ nguyên**; dưới đây là chỗ app khác Expected, chờ người ra đề / PO xác nhận.

## Giao diện đã đổi

| TC | Expected | Thực tế |
|---|---|---|
| 136 | Tiêu đề `Book Management` cạnh nút `+ New book` | Không còn tiêu đề; thay bằng khối giới thiệu `Find your next great read` kèm ô tìm riêng; `New book` là nút nổi |
| 136 | Điều hướng đáy mục thứ 5 là `File` | Mục thứ 5 là `Contact` |
| 137 | Thẻ chiếm hết bề ngang (1 cột) | Lưới 2 cột |
| 137, 181 | Thẻ có avatar người đăng và ngày `dd ThMM yyyy` | Không có; thẻ có chip danh mục, tên tác giả, nút giỏ hàng |
| 182 | (ghi chú kỹ thuật) trong thẻ không có `Button` | Thẻ có nút `Add to cart`; vẫn không có nút bút |

## Giới hạn của script

| TC | Giới hạn |
|---|---|
| 137, 144 | `SM-A` tạo qua API không kèm ảnh → không kiểm được ảnh bìa thật, ô `‹ 1/1 ›` và ảnh thu nhỏ |
| 136–188 | Dùng tài khoản A trong `.env` thay cho `TK-MB` |
| 136 | Chữ cái trên avatar không có trong cây phần tử → chỉ kiểm nút avatar hiển thị |
| Mọi TC mở tab Book | App thỉnh thoảng hiện `0 books` và không tự tải lại (API cùng lúc trả 200 sau 1,5–2,7 s); script mở lại tab, tối đa 5 lần, có annotation `app-0-books` |
| 189 | Chưa tự động hoá (phải chọn ảnh qua trình chọn file của Android) |
