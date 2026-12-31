# Ưu tiên & ràng buộc làm việc của người dùng

> Cập nhật: 31-12-2026 · Nguồn: `CLAUDE.md` + yêu cầu trực tiếp. Bổ sung khi người dùng sửa/chốt thêm.

## Cách người dùng muốn làm bài BK01

- Làm **lần lượt theo ngày** (Ngày 0, 1, 2…) và được **hướng dẫn từng bước**; việc của "[Bạn]" trong lịch thì người dùng tự làm (đăng ký tài khoản, nhập GitHub Secrets, bật emulator…), agent không làm thay mật khẩu/secret.
- File **Excel đề là chuẩn** khi lệch với Word (chốt 21-12-2026). Bộ kit hiện có **là bản mới nhất** (chốt 21-12-2026). Dọn CRM khỏi repo (chốt 21-12-2026).
- Máy yếu (RAM ~16 GB hay quá tải) — tránh mở nhiều thứ nặng cùng lúc; khuyên đóng Chrome khi bật emulator.

## Giao tiếp

- Luôn **Tiếng Việt**, ngắn gọn, có căn cứ; xưng hô tôn trọng (xưng "em", gọi "sếp"/"anh/chị") theo rule toàn cục.
- Không đoán nguyên nhân lỗi mơ hồ — nêu bằng chứng trực tiếp.

## Git (read-only)

- **Cấm** mọi lệnh đổi trạng thái code: `pull`, `checkout`, `merge`, `rebase`, `reset`. **Vì sao:** code trên server có thể chưa cập nhật; pull sẽ ghi đè phần đang chỉnh ở local.
- Chỉ dùng `git status`, `git diff`, `git log`. Cần file/nội dung mới → hỏi người dùng. Commit chỉ khi người dùng yêu cầu.

## Bí mật & `.env`

- Được đọc `.env` ở gốc để lấy tài khoản/mật khẩu/token chạy test — **không ghi lại, không in ra log, không đưa vào `docs/` hay `memories/`**. Chỉ ghi *hình thái* (`<16 ký tự hex>`).
- Phải xin phép trước khi xoá file source.

## Browser & test

- Debug UI bằng **Playwright MCP, headed**, desktop `1600×750`; **không** `browser_resize` vượt cửa sổ. Khi **chạy suite** thì Web chạy ẩn mặc định (người dùng chốt 24-12-2026, máy không chịu được nhiều cửa sổ).
- Không đoán locator — inspect DOM thật. Không `waitForTimeout`/`Thread.sleep`.
- Sau khi sửa code chỉ chạy lại case bị ảnh hưởng, không chạy full Android; Android đạt 1 lượt là đủ (chốt 30-12-2026).
- API / Web chỉ "xong" khi PASS ổn định 2 lần liên tiếp + đạt Definition of Done (xem `CLAUDE.md` mục *Cleanup & Delivery*).
- Report Allure: tên test Tiếng Việt, step Arrange/Act/Assert, ảnh cuối mọi test, output gom vào `reports/`.

## Tài liệu

- Ngày trong nội dung viết `DD-MM-YYYY`; tên file giữ `YYYYMMDD`/timestamp.
- Đọc `README.md` danh mục **trước**, rồi mới mở file module cần dùng (chuỗi 3 tầng) — không glob cả `docs/`.
- Bộ nhớ lưu **trong repo** tại `memories/` (yêu cầu ngày 21-12-2026), `MEMORY.md` làm map; chia nhỏ theo module để không phình.
