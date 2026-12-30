# Báo cáo phân tích flaky test — 30-12-2026

Chạy theo `/analyze-flaky-tests` (mode FIX) cho các case API và Web đã đỏ ở chặng 6.

## Tổng quan

| Mục | Giá trị |
|---|---|
| Framework | Playwright Test (TypeScript) |
| Phạm vi | `BK_AUTH_TC_064` (API, 6 biến thể) · `113` · `115` · `131` · `137` · `174` (Web) |
| Tần suất đỏ ban đầu (9 lượt cả bộ) | `115`: 3 lượt · `064 (f)`, `113`, `131`, `137`, `174`: 1 lượt mỗi case |
| Mức độ | 🟡 Trung bình — làm suite đỏ chập chờn, không che lỗi nghiệp vụ |

## Root cause

| Case | Triệu chứng | Loại | Nguyên nhân | Cách xử lý (đã làm ở chặng 6) |
|---|---|---|---|---|
| `115` | Chờ response Logout quá 90 giây, dọn tài khoản lỗi | Ứng dụng | Trang Book gọi `GET /api/book` không ngừng (`BUG_book_1798613600_TC115`) | Chặn `GET /api/category-book` trong TC |
| `113` | Không thấy lời chào sau 10 giây | Môi trường (timing) | Đăng nhập + `/api/me` mất hơn 10 giây | `expect` Web 20 giây |
| `131` · `137` · `174` | `400` / `401` / `500` khi dựng tài khoản | Môi trường | Server dùng chung trả lỗi thất thường | Thử lại ở bước Arrange |
| `064 (f)` | 7.086 ms, ngưỡng 5.000 ms | Môi trường | Server chậm | Giữ ngưỡng |

Nguyên nhân phụ nhiều khả năng của nhóm "môi trường" là tải do vòng lặp ở `115`. Đây là suy luận, chưa chứng minh.

Không thấy nguyên nhân do locator, dữ liệu trùng hay test phụ thuộc thứ tự.

## Kết quả verify (3 lần liên tiếp mỗi case, `--retries=0`)

| Nền tảng | Kết quả | Thử lại khi dựng dữ liệu |
|---|---|---|
| API | 18/18 | 0 |
| Web | 15/15 | 0 |

`113`, `131`, `137`, `174` là test đỏ dự kiến (`test.fail`). Đã đọc thông báo lỗi trong Allure results: cả 3 lần của mỗi case đều đỏ đúng lý do đã ghi (đoạn chào tiếng Anh, redirect mất query, còn khoá trong Local Storage, body `PATCH` 5 khoá).

Lượt này không sửa thêm code.

## Trạng thái

✅ STABILIZED với phạm vi trên.

Giới hạn: chạy riêng 6 case nên tải lên server thấp hơn khi chạy cả bộ. Lỗi từ server vẫn có thể xuất hiện lại.
