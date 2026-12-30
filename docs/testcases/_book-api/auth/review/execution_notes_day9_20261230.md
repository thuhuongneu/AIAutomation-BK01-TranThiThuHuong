# Chặng 6 — Chạy và xử lý đỏ — 30-12-2026

Lệnh: `npm test` (API 3 luồng, rồi Web 5 luồng), headless. Log từng lượt: `reports/logs/day9_run<n>.log` (không commit).

## Kết quả từng lượt

| Lượt | API | Web | Đỏ |
|---|---|---|---|
| 1 | 72/73 | 36/38 | `TC_064 (f)` · `TC_115` · `TC_131` |
| 2 | 73/73 | 37/38 | `TC_174` |
| 3 | 73/73 | 37/38 | `TC_113` |
| 4 | 73/73 | 37/38 | `TC_137` |
| 5 | 73/73 | 37/38 | `TC_115` |
| 6 | 73/73 | 38/38 | — |
| 7 | 73/73 | 37/38 | `TC_115` |
| 8 | 73/73 | 38/38 | — |
| 9 | 73/73 | 38/38 | — |

Lượt 8 và 9 xanh liên tiếp, không lần nào phải thử lại. "Đạt" gồm cả các test `test.fail` (known bug / known issue) fail đúng dự kiến.

## Phân loại và xử lý

| Case | Triệu chứng | Loại | Xử lý |
|---|---|---|---|
| `TC_064 (f)` | Phản hồi 7.086 ms, ngưỡng 5.000 ms | Môi trường | Không đổi ngưỡng; các lượt sau đạt |
| `TC_131` | Đăng ký tài khoản tạm trả `400 Invalid data.` | Môi trường | Thử lại ở bước dựng dữ liệu |
| `TC_174` | `POST /api/login` trả `500` | Môi trường | Như trên |
| `TC_137` | Token vừa cấp bị trả `401 Token has been revoked` | Ứng dụng / môi trường, chưa rõ | Như trên; chưa log bug riêng vì không tái hiện chủ động được |
| `TC_113` | Đăng nhập + `/api/me` mất hơn 10 giây | Môi trường | Web: `expect` 20 giây, timeout test 90 giây |
| `TC_115` (bước dọn) | Xoá tài khoản trả `401` / `400` | Môi trường | Dọn thử tối đa 2 lần; tài khoản sót đã xoá tay |
| `TC_115` (flaky) | Trang Book gọi `GET /api/book` không ngừng | Ứng dụng | `BUG_book_1798613600_TC115`; test chặn `GET /api/category-book` |

Không sửa Expected và không hạ assertion nào của TC.

Kiểm lại độ ổn định bằng `/analyze-flaky-tests`: [flaky_analysis_20261230.md](flaky_analysis_20261230.md).

## Android + E2E (emulator `Pixel_9`, 1 thiết bị)

Theo người dùng chốt: Android chỉ cần đạt 1 lượt, case đỏ chạy lại riêng.

| Lượt | Phạm vi | Kết quả |
|---|---|---|
| 1 | 8 TC + E2E | 7/9 · đỏ `TC_161`, `TC_162` (20 phút) |
| 2 | `TC_161`, `TC_162` | 0/2 — lặp lại đúng lỗi |
| 3 | `TC_161`, `TC_162` (sau khi sửa) | 2/2 |

Tổng: 8/8 TC Android + E2E đạt (`TC_136`, `137`, `181` là known issue giao diện đổi).

| Case | Triệu chứng | Loại | Xử lý |
|---|---|---|---|
| Trước lượt 1 | Emulator không có mạng (Wi-Fi `DISCONNECTED`) | Môi trường | `adb shell cmd wifi connect-network AndroidWifi open` |
| `TC_161` · `TC_162` | Cuộn 30 lần không thấy dòng `Showing …` | Script | `sortAndWait` chờ danh sách tải lại rồi mới cuộn (`BookListScreen.ts`) |

`BK_BOOK_TC_162` gắn `@KnownBug` (giá bán âm, `AMB-BK-BOOK-01`) nhưng lượt 3 giá thẻ đầu không âm nên test đạt bình thường. Chưa kết luận lỗi đã được sửa vì dữ liệu dùng chung thay đổi theo thời điểm.
