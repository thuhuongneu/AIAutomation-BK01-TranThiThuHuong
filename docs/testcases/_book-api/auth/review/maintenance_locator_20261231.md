# Chặng 7 — Bảo trì locator — 31-12-2026

Chạy theo `/heal-locators` (mode HEAL) trên toàn bộ Page Object Web (`src/pages`). Google Chrome `1600×750`, chạy ẩn theo yêu cầu người dùng.

## Kết quả rà

Đối chiếu 46 locator với DOM thật ở các trạng thái: khách, đã đăng nhập, menu tài khoản mở, trang Book, trang User, My Profile.

| Trạng thái | Số lượng | Ghi chú |
|---|---|---|
| ✅ Đúng phần tử | 42 | — |
| ⚠️ Dễ gãy | 1 | `DashboardPage.welcomeDescription` |
| 🔴 Gãy / mơ hồ / sai phần tử | 0 | — |
| ❓ Chưa kiểm được | 3 | Lựa chọn Division, lựa chọn Ward (chưa mở danh sách khi rà) · `SignInPage.invalidPasswordText` (test chỉ khẳng định câu này không hiện) |

Chưa rà locator Android (`src/screens`) vì emulator không bật.

## Trước / sau

`src/pages/DashboardPage.ts:26`, dùng ở `BK_AUTH_TC_113`:

```diff
- this.welcomeDescription = this.welcomeHeading.locator('xpath=following::p[1]');
+ this.welcomeDescription = page.getByTestId('home-welcome-link').locator('..').getByRole('paragraph');
```

**Vì sao sửa:** XPath cũ lấy thẻ `<p>` kế tiếp ở bất kỳ đâu trên trang, không giới hạn trong thẻ chào. Locator mới chỉ tìm trong thẻ chứa `data-testid="home-welcome-link"`.

| Tình huống | Trước | Sau |
|---|---|---|
| Trang thật, trước và sau khi tải lại | 1 phần tử, đúng đoạn mô tả | 1 phần tử, cùng phần tử đó |
| **Giả lập** trên trình duyệt: gỡ đoạn mô tả khỏi thẻ chào | 1 phần tử, **sai**: `total: 6538 users` | 0 phần tử |

Đây là sửa phòng ngừa: giao diện thật chưa làm gãy locator cũ.

## Chạy lại

| Lượt | Kết quả | Dọn tài khoản tạm |
|---|---|---|
| 1 | Đúng dự kiến | Đã xoá |
| 2 | Đúng dự kiến | Đã xoá |

`BK_AUTH_TC_113` là known issue ([ghi nhận Web](execution_notes_web_20261224.md)): Expected là đoạn chào tiếng Việt, app hiện tiếng Anh, nên test đỏ dự kiến (`test.fail`). Đã đọc thông báo lỗi của cả 2 lượt: locator mới lấy đúng đoạn `You can manage users, books…`, chỉ lệch ở câu chữ. Expected và assertion giữ nguyên.

`npm run typecheck` đạt. Không chạy lại cả bộ Web vì chỉ `TC_113` dùng locator này.
