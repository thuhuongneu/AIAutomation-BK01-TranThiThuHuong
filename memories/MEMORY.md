# MEMORY.md — Bản đồ bộ nhớ của repo (BK01 · Book)

> **Đây là file map.** Không chứa nội dung chi tiết — chỉ chỉ đường tới đúng file. Bộ nhớ nằm **trong repo**, commit cùng code. 🔒 **Không ghi mật khẩu/token/cookie** vào bất kỳ file nào ở đây.

## 1. Cách dùng (BẮT BUỘC mỗi khi nhận yêu cầu)

1. Đọc `CLAUDE.md` (luật cứng + quy tắc đề tài BK01).
2. Đọc file này, chọn **đúng** file theo bảng "Đang làm gì → đọc file nào" (thường 1–3 file, không đọc hết).
3. Cần số liệu mới nhất → mở `docs/**/README.md` mà file bộ nhớ trỏ tới. **Bộ nhớ là ảnh chụp theo ngày; `docs/` mới là nguồn sự thật** — lệch thì tin `docs/` và sửa bộ nhớ.
4. Làm việc, rồi **ghi lại** điều mới học (mục 3).

## 2. Đang làm gì → đọc file nào

| Đang làm | Đọc |
|---|---|
| Mới vào dự án / cần biết đề, chỉ tiêu, lịch | [workflow/lich-14-ngay-va-ban-giao.md](workflow/lich-14-ngay-va-ban-giao.md) |
| Hiểu hệ thống Book (URL, mặt, môi trường, module, quyền QA) | [systems/book.md](systems/book.md) |
| Chi tiết module AUTH / BOOK / USER · lỗi bảo mật F-xx | [systems/book/auth.md](systems/book/auth.md) · [book.md](systems/book/book.md) · [user.md](systems/book/user.md) · [security-findings.md](systems/book/security-findings.md) |
| Chọn TC để automate, quy tắc `@KnownBug`/`@NeedsVerify`, giữ TC ID | [testcases/nguon-tc-va-quy-tac.md](testcases/nguon-tc-va-quy-tac.md) |
| Dựng framework, stack, cấu trúc `src/` | [framework/nguon-goc-va-lich-su.md](framework/nguon-goc-va-lich-su.md) |
| TC nào đã automate, kết quả lần chạy cuối, bug liên quan | [docs/traceability/_book-api/traceability_matrix.md](../docs/traceability/_book-api/traceability_matrix.md) (RTM, không chép sang đây) |
| Allure / `npm run report` / metadata tiếng Việt | [framework/allure-report.md](framework/allure-report.md) |
| GitHub Actions, secrets, artifact | [framework/ci-github-actions.md](framework/ci-github-actions.md) |
| Chạy nhiều trình duyệt (điểm cộng) | [framework/chay-test-da-trinh-duyet.md](framework/chay-test-da-trinh-duyet.md) |
| **Gặp lỗi / flaky / môi trường lạ** (đọc trước khi mất công debug) | [framework/loi-da-gap-va-cach-sua.md](framework/loi-da-gap-va-cach-sua.md) |
| Android: Appium, emulator, app Book, locator | [mobile/appium-app-book.md](mobile/appium-app-book.md) |
| Skills/lệnh `/…`, công cụ còn thiếu trong repo | [toolkit/skills-va-cong-cu.md](toolkit/skills-va-cong-cu.md) · [toolkit/hien-trang-repo-va-cong-cu.md](toolkit/hien-trang-repo-va-cong-cu.md) |
| Cách người dùng muốn làm việc (xưng hô, git, `.env`, browser) | [user/uu-tien-lam-viec.md](user/uu-tien-lam-viec.md) |

## 3. Quy ước ghi bộ nhớ

**Ghi khi:** học được điều **không suy ra được từ code/`docs/`** hoặc đắt để tìm lại — quyết định, ràng buộc môi trường, bẫy đã gặp, việc còn treo, điều đã thử mà không được. **Không ghi:** thứ `docs/`/`CLAUDE.md`/git đã có; mật khẩu/token/cookie; nội dung dài chép lại.

**Ghi ở đâu:** lỗi + cách sửa → `framework/loi-da-gap-va-cach-sua.md` · quyết định framework → `framework/` · điều về app/Appium → `mobile/` · điều về TC → `testcases/` · ưu tiên người dùng → `user/` · module mới → `systems/book/<module>.md` **và** thêm 1 dòng vào bảng mục 2.

**Khuôn mỗi file:** tiêu đề · dòng `> Cập nhật: DD-MM-YYYY · Nguồn: …` · mục ngắn · `**Vì sao:**` cho quyết định, `**Áp dụng:**` cho cách xử lý.

**Giữ gọn:** mỗi file ≤ ~100 dòng (vượt thì tách) · một sự thật một chỗ (chỉ link) · sửa tại chỗ thay vì để cả cũ lẫn mới · ngày `DD-MM-YYYY` · thêm/xoá/đổi tên file → cập nhật bảng mục 2 ngay.

## 4. Nhật ký bộ nhớ

| Ngày | Thay đổi |
|---|---|
| 21-12-2026 | Khởi tạo bộ nhớ ban đầu từ `docs/**/README.md` (số liệu đến 20-10-2026) |
| 21-12-2026 | Ngày 1: bỏ hệ thống Perfex CRM (backup ngoài repo), dựng lại theo cấu trúc đề BK01 — `framework/` `systems/` `testcases/` `toolkit/` `user/` `workflow/` `mobile/` |
| 21-12-2026 | Ngày 2: chọn TC automation (43 API · 30 Web · 15 Android) + dựng khung Playwright TS; sửa banner BK01 cho 5 skill sinh code. Thêm kết quả vào `testcases/nguon-tc-va-quy-tac.md`, `framework/*`, `workflow/*` |
| 24-12-2026 | Chặng 5 Web xong: ghi bẫy Web vào `framework/loi-da-gap-va-cach-sua.md`, tiến độ vào `workflow/*` |
| 30-12-2026 | Chặng 6 và 8: thêm lỗi môi trường / flaky vào `framework/loi-da-gap-va-cach-sua.md`, quyết định report và CI vào `framework/ci-github-actions.md` |
| 31-12-2026 | Chặng 7, 9, 10: rà toàn bộ file, sửa thông tin cũ (số TC, trạng thái framework, việc đã push, lỗi không còn tái hiện), gộp nhật ký Android thành bảng trạng thái, thêm đường dẫn tới RTM |
