# CI — GitHub Actions

> Cập nhật: 21-12-2026 · Trạng thái: **chưa viết workflow** (Ngày 10–11). 15 điểm cùng với report.

## Yêu cầu của đề

- `.github/workflows/*.yml` chạy suite **API + Web** khi: `push` · `pull_request` · `workflow_dispatch` · `schedule`.
- Headless + parallel · **cache dependency** (npm) · **secrets** cho tài khoản · **upload artifact** report (`reports/`, 1 artifact).
- Cần ≥ 1 lần chạy **xanh** suite API + Web trên `main`, report tải được. Link run xanh nộp kèm.
- Android: chạy **local/emulator**, đính ảnh report vào README. Android trên CI (emulator) = điểm cộng +4, chỉ làm nếu dư sức.
- Thông báo Slack/Telegram theo lịch = +3.

## Secrets (người dùng tự nhập — agent không nhập thay)

GitHub → Settings → Secrets and variables → Actions. Tên biến khớp `.env.example`: `USER_A_EMAIL`, `USER_A_PASSWORD`, `USER_B_EMAIL`, `USER_B_PASSWORD` (+ `DATA_PREFIX`, `WEB_BASE_URL`, `API_BASE_URL` nếu không để mặc định). **Không** in secret ra log; không commit.

## Lưu ý

- API tối đa **3 luồng** trên CI (server dùng chung); không để `schedule` chạy quá dày làm spam hệ thống.
- Suite phải tự dọn dữ liệu — CI chạy lặp lại sẽ để rác nếu teardown hỏng.
- Điều kiện nộp: repo **public** → tuyệt đối không lộ secret trong workflow/log.
