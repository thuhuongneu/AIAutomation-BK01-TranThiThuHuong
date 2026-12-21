# Book `BK` — module USER (Người dùng)

> Cập nhật: 21-12-2026 · Nguồn: [REQUIREMENTS_USER_SUMMARY.md](../../../docs/requirements/_book-api/user/REQUIREMENTS_USER_SUMMARY.md), [TEST_CASES_USER_SUMMARY.md](../../../docs/testcases/_book-api/user/TEST_CASES_USER_SUMMARY.md) (đến 20-10-2026)

- 5 endpoint · **131 REQ** (`REQ-BK-USER-01 → 131`, kế tiếp `132`; danh mục ghi AMB kế tiếp `AMB-BK-USER-22` nhưng `USER-22` đã được dùng cho giả định REQ-32→35 — đối chiếu danh mục trước khi cấp mã AMB mới; RISK kế tiếp `10`) · 12 Story · **22/22 AMB đã chốt** · **149 TC** (`BK_USER_TC_001 → 149`).
- Ba mặt ✅ (lên ✅ 20-10-2026). Thành phần REQ: API 77 · Web 3 · Android 12 · dùng chung.

## Quyết định thiết kế (đừng viết TC kỳ vọng ngược lại)

- `GET /api/user` **công khai là cố ý** (`AMB-BK-02`) — F-01 viết thành TC xác nhận hành vi.
- Không có vai trò quản trị → sửa/xoá người dùng khác **là thiết kế** (`AMB-BK-USER-01`).

## REQ ghi kỳ vọng mà hệ thống chưa đạt (`@KnownBug`)

`75`, `79`, `90`, `92`, `109`, `116 → 119` (mặt API) · `120` (Android: tab User không về danh sách) · `124` (lỗi validation dính giữa các hộp thoại) · `129` (Android: Update user lỗi `Error in processing request`) · `30` (🟡, Web→Android).
**`REQ-BK-USER-116` (F-32) cần Dev xác minh.**

## Chưa kiểm chứng

- `REQ-32 → 35` (thêm người dùng trên Android) khai **theo giả định** `AMB-BK-USER-22`, TC `@NeedsVerify` — agent không nhập mật khẩu trên production.
- `REQ-37 → 40` bị chặn bởi `REQ-129` (sửa/khoá lỗi).
- Vai **khách** (app chưa đăng nhập) đã khảo sát 20-10-2026: `USER-129`, `130`; 4 AMB chốt bằng `DEMO-AMB-2010` (có 1 🔴 `AMB-BK-USER-21`).

Bảo mật: F-01, F-02, F-06, F-07, F-32, F-34 → [security-findings.md](security-findings.md).
