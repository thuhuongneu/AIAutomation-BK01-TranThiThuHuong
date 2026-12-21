# Book `BK` — module AUTH (Xác thực & Phiên đăng nhập)

> Cập nhật: 21-12-2026 · Nguồn: [REQUIREMENTS_AUTH_SUMMARY.md](../../../docs/requirements/_book-api/auth/REQUIREMENTS_AUTH_SUMMARY.md), [TEST_CASES_AUTH_SUMMARY.md](../../../docs/testcases/_book-api/auth/TEST_CASES_AUTH_SUMMARY.md) (đến 26-09-2026)

- 6 endpoint API · **126 REQ** (`REQ-BK-AUTH-01 → 126`, kế tiếp `127`; AMB kế tiếp `36`, RISK `12`) · 6 Story · **35/35 AMB đã chốt** · **193 TC** (`BK_AUTH_TC_001 → 193`).
- Ba mặt ✅: API · Android (Sign in/up, Logout, Profile, Settings, Exit app) · Web. Vế "cập nhật hồ sơ thành công" trên Android vẫn `❔` vì `REQ-122`.

## REQ ghi kỳ vọng mà hệ thống chưa đạt (TC `@KnownBug` — mở bug bằng `/create-bug-report`)

| REQ | Mặt | Nội dung |
|---|---|---|
| `97` | Web | (🟡 đổi 25-09-2026) |
| `114`, `115`, `118` | Web | `118` mở rộng sang Android, Android cũng chưa đạt |
| `122` | Android | Save Profile lỗi |

REQ theo quyết định PO **chưa kiểm chứng** (`@NeedsVerify`): `REQ-BK-AUTH-120`.

## Điều đáng nhớ

- `PATCH /api/profile` (F-16): mọi body đều 422 trên API; nhưng **từ web thành công với body đủ khoá** (`AMB-BK-AUTH-21` thu hẹp F-16: lỗi chỉ khi body **thiếu khoá**).
- Login trả **403** cho tài khoản bị khoá. Cột `Name` giới hạn **191** ký tự (không phải 250 — đã sửa `REQ-AUTH-73`).
- Đã chốt là **lỗi**: `AMB-BK-AUTH-01`, `02`, `04` (20-09-2026). `AMB-BK-AUTH-20` mở 🟡 từ 20-09-2026.
- 8 REQ dùng chung `Android · API · Web`; 29 REQ web → `Android · Web` đã chuyển lên index.
- Mọi luồng nhập mật khẩu / tạo tài khoản trên Android chưa được agent kiểm chứng.

Bảo mật liên quan: F-16, F-17, F-18, F-19, F-20, F-23 → [security-findings.md](security-findings.md).
