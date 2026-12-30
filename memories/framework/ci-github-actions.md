# CI — GitHub Actions

> Cập nhật: 30-12-2026 · Trạng thái: `.github/workflows/playwright.yml` đã viết, chạy thử tại máy (`CI=true`) xanh; **chưa chạy trên GitHub**. 15 điểm cùng với report.

## Quyết định đã chốt

- Upload **chỉ** `reports/allure-report` (1 file HTML khi `CI`), sau `scripts/redact-reports.mjs`; trace tắt trên CI. **Vì sao:** repo public, Playwright ghi giá trị `fill()` (mật khẩu) vào tên step, `error-context.md`, HTML report; trace zip không che được.
- `concurrency` không huỷ lượt đang chạy (để còn dọn dữ liệu); PR từ fork bị bỏ qua vì không có secrets.

## Yêu cầu của đề

- `.github/workflows/*.yml` chạy suite **API + Web** khi: `push` · `pull_request` · `workflow_dispatch` · `schedule`.
- Headless + parallel · **cache dependency** (npm) · **secrets** cho tài khoản · **upload artifact** report (`reports/`, 1 artifact).
- Cần ≥ 1 lần chạy **xanh** suite API + Web trên `main`, report tải được. Link run xanh nộp kèm.
- Android: chạy **local/emulator**, đính ảnh report vào README. Android trên CI (emulator) = điểm cộng +4, chỉ làm nếu dư sức.
- Thông báo Slack/Telegram theo lịch = +3.

## Secrets (người dùng tự nhập — agent không nhập thay)

GitHub → Settings → Secrets and variables → Actions. Tên biến khớp `.env.example`: `USER_A_EMAIL`, `USER_A_PASSWORD`, `USER_B_EMAIL`, `USER_B_PASSWORD`, `LOCKED_USER_EMAIL`, `LOCKED_USER_PASSWORD`. **Không** in secret ra log; không commit.

## Lưu ý

- API tối đa **3 luồng** trên CI (server dùng chung); không để `schedule` chạy quá dày làm spam hệ thống.
- Suite phải tự dọn dữ liệu — CI chạy lặp lại sẽ để rác nếu teardown hỏng.
- Điều kiện nộp: repo **public** → tuyệt đối không lộ secret trong workflow/log.
