# Book `BK` — module BOOK (Sách)

> Cập nhật: 21-12-2026 · Nguồn: [REQUIREMENTS_BOOK_SUMMARY.md](../../../docs/requirements/_book-api/book/REQUIREMENTS_BOOK_SUMMARY.md), [TEST_CASES_BOOK_SUMMARY.md](../../../docs/testcases/_book-api/book/TEST_CASES_BOOK_SUMMARY.md) (đến 20-10-2026)

- 5 endpoint · **158 REQ** (`REQ-BK-BOOK-01 → 158`, kế tiếp `159`; AMB kế tiếp `41`, RISK `11`) · 13 Story · **40/40 AMB đã chốt** · **180 TC** (`BK_BOOK_TC_001 → 180`).
- Ba mặt ✅ (lên ✅ 20-10-2026). Android: đọc, lọc, form, validation, khách, lượt xem, Promotion, xoá ✅.

## Quyết định thiết kế

Không có vai trò → sửa/xoá sách của người khác **là thiết kế** (`AMB-BK-BOOK-15`).

## REQ ghi kỳ vọng mà hệ thống chưa đạt (`@KnownBug`)

- Web: `17`, `48`, `51` (`51` mở rộng `Android · Web · API`).
- API: `82`, `83`, `85`, `88`, `95`, `101`, `104`, `111`, `114`, `123`, `130`, `137`, `138`, `139`, `140`, `141`, `143`, `145`, `146` (`142` là `@NeedsVerify`).
- Android: `147` (**tạo sách lỗi**, thử lại 20-10-2026 vẫn lỗi) · `148` (tab Book không về danh sách) · `154` (breadcrumb Modify sai) · `155` (lưu thay đổi lỗi, thông báo không chữ). Vế tạo/sửa **thành công** `❔` vì bị `147` chặn.
- `REQ-03`, `34` (🟡) và `52` theo quyết định PO chưa kiểm chứng (`@NeedsVerify`). `AMB-BK-BOOK-34` (🔴): tạo sách thất bại trên Android là **lỗi app**, nguyên nhân cần Dev xác minh.

## Bẫy

- Hộp xoá sách trên Android hiện **tên form khác**.
- Lọc khoảng giá sách **mất cận dưới** (`AMB-BK-BOOK-02`).
- `price` âm được chấp nhận (F-04); nguyên nhân gốc có thể là khuyến mãi toàn hệ thống áp lên `currentPrice` (**F-35**).
- Test API tạo sách/danh mục để lại rác — luôn dọn; từng có sách `Auto BKAPI NoPrice <timestamp>` sót.

Bảo mật: F-02, F-04, F-05, F-35, F-36, F-37, F-42, F-45 → [security-findings.md](security-findings.md).
