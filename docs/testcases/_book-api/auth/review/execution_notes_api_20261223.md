# Ghi nhận khi chạy automation — `AUTH` · API part 01 — 23-12-2026

Phạm vi: 21 TC đã chọn trong part 01. Kết quả giống nhau ở 2 lượt liên tiếp (3 luồng): **18 TC đạt** (trong đó `TC_080` là lỗi đã biết, fail đúng như dự kiến) · **3 TC fail**.

## 1. TC fail vì API đã đổi so với lúc viết TC

Spec online khác snapshot `openapi_2026-09-19.json` (không chỉ phần `default` dạng ngày). Spec mới ghi: sai email và sai mật khẩu cùng trả `401` `Invalid email or password.`

| TC ID | Expected của TC | Thực tế |
|---|---|---|
| `BK_AUTH_TC_073` (a · b · c) | `400` `Invalid password.` | `401` |
| `BK_AUTH_TC_074` | `404` `User not found.` | `401` |
| `BK_AUTH_TC_081` (a · b · d) | `400` hoặc `422` | `401` (vẫn không vượt được đăng nhập; biến thể `c` đạt) |

Expected **giữ nguyên**. Đề nghị người phụ trách TC chạy delta (`/generate-requirements-from-api` → `/update-testcases-from-impact`) hoặc chốt đây là lỗi.

## 2. Lỗi `F-19` không còn tái hiện

`BK_AUTH_TC_062` và `BK_AUTH_TC_075` đạt Expected: thiếu `email` trả `422` báo thiếu field (spec mới đã bỏ `email.default`). Đề bài yêu cầu coi 2 TC này là `@KnownBug`; script giữ tag `@KnownBug` nhưng **không** đánh `test.fail` vì hệ thống đang đúng.

## 3. Quyết định khi viết script

| Điểm | Quyết định |
|---|---|
| Ngưỡng thời gian phản hồi | `API_SLA_MS=5000`. TC không quy định; ngưỡng 2000 ms làm đỏ ngẫu nhiên (đo được 2566 ms) |
| Dữ liệu | Mỗi test tự tạo tài khoản, dọn bằng token chính chủ; lượt cuối tạo 25, xoá 24, 1 tài khoản do `TC_074` tự xoá trong test → còn sót 0 |

## 4. Part 02 (22 TC) và kết quả toàn bộ 43 TC

Hai lượt toàn bộ suite API liên tiếp (3 luồng) giống nhau: 72 test · 54 đạt · 18 fail. Theo TC: **43 đã viết · 34 đạt · 1 lỗi đã biết (`TC_080`) · 8 fail**. Dữ liệu mỗi lượt: tạo 56 tài khoản, xoá 54, 2 tài khoản do test tự xoá, còn sót 0.

| TC ID | Expected của TC | Thực tế (status đúng trừ `104`) |
|---|---|---|
| `BK_AUTH_TC_088` | `401`, body `{}` | `401`, body có `msg` |
| `BK_AUTH_TC_089` (a → d) | `401`, body `{}` | `401`, body có `msg` |
| `BK_AUTH_TC_095` (a → d) | `msg` = `Unauthorized` | `Invalid or expired token` |
| `BK_AUTH_TC_097` | `msg` = `User no longer exists` | `Token has been revoked. Please login again.` |
| `BK_AUTH_TC_104` | `400` `Invalid password.` | `401` (mật khẩu cũ đã bị từ chối đúng) |

Cả 8 TC fail (gồm 3 TC ở mục 1): server vẫn từ chối đúng, chỉ đổi status hoặc câu thông báo.

**Lỗi đã biết nay không còn tái hiện:** `F-16` (`TC_098` · `099` · `102` · `103` đạt) và `F-17` (`TC_090` đạt). Script giữ tag `@KnownBug`, không đánh `test.fail`.

## 5. Đánh dấu known issue cho 8 TC lệch (quyết định của người dùng, 23-12-2026)

`src/api/api-changes.ts` chỉ đánh `test.fail` khi response đúng là hành vi mới đã ghi nhận (`401` + đúng câu thông báo); Expected của TC vẫn được assert. Hành vi khác (`200`, `500`, câu khác) vẫn làm test đỏ. 8 TC này **không tính vào pass rate**: 43 TC = 34 đạt · 1 bug (`TC_080`) · 8 lệch do API đổi. Hai lượt liên tiếp: 72/72 test chạy đúng dự kiến.
