# Framework — nguồn gốc, quyết định, lịch sử

> Cập nhật: 21-12-2026 · Trạng thái: **chưa dựng code** (dựng ở Ngày 2). File này ghi quyết định đã chốt.

## Nguồn gốc

Kit `anhtester/claude-testing-skills` (repo riêng) → copy vào repo này: `CLAUDE.md`, `.claude/` (rules + 66 skills), `docs/` (bộ TC Book). Người dùng xác nhận 21-12-2026 **kit hiện có là bản mới nhất**. Đã custom theo stack (xem *Nhật ký tuỳ biến* trong `CLAUDE.md`). Kit có sẵn tài liệu mẫu cấu trúc: `.claude/skills/skills-framework-architect/references/PROJECT_STRUCTURE.md` + `CODE_TEMPLATES.md`.

## Quyết định stack

| Hạng mục | Chọn | Vì sao |
|---|---|---|
| Ngôn ngữ / runner | TypeScript + **Playwright Test** | Đề khuyến nghị; một runner cho API + Web (+ Appium qua fixture) |
| API | Playwright `request` + client/service layer, `src/api/` (+ `models/`) | Đề bắt buộc client tách khỏi test, token động qua `/api/login` |
| Android | **Appium** (UiAutomator2) + WebdriverIO, trong fixture Playwright | Cùng runner → một report Allure, một lệnh chạy. **Chốt chính thức ở Ngày 2** sau khi dựng thử |
| Report | Allure cục bộ (devDependency) | Máy không cài Allure; clone về `npm run report` là mở được |
| Song song | 5 luồng mặc định; **project API ≤ 3** | Server Production dùng chung |

## Cấu trúc đích (theo đề mục H)

`src/pages/` · `src/screens/` · `src/api/` (+`models/`) · `src/tests/{api,web,mobile}/<module>/` · `src/fixtures/` · `src/utils/` (`env.config`, `logger`, `TestDataGenerator`) · `src/setup/` · `capabilities.json` · `test-data/` · `reports/` (không commit) · `.github/workflows/` · `playwright.config.ts` · `tsconfig.json` · `package.json` · `.env.example` · `.gitignore` · `README.md`.

## Lịch sử

| Ngày | Việc |
|---|---|
| 21-12-2026 | Chốt stack; bỏ CRM; dựng `.gitignore`, `.env.example`, `.env`; chưa có `package.json` |
