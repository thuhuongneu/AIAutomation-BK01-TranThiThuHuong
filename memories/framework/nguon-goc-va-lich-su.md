# Framework — nguồn gốc, quyết định, lịch sử

> Cập nhật: 31-12-2026 · Trạng thái: framework chạy đủ API + Web + Android + CI. File này ghi quyết định đã chốt.

## Nguồn gốc

Kit `anhtester/claude-testing-skills` (repo riêng) → copy vào repo này: `CLAUDE.md`, `.claude/` (rules + 66 skills), `docs/` (bộ TC Book). Người dùng xác nhận 21-12-2026 **kit hiện có là bản mới nhất**. Đã custom theo stack (xem *Nhật ký tuỳ biến* trong `CLAUDE.md`). Kit có sẵn tài liệu mẫu cấu trúc: `.claude/skills/skills-framework-architect/references/PROJECT_STRUCTURE.md` + `CODE_TEMPLATES.md`.

## Quyết định stack

| Hạng mục | Chọn | Vì sao |
|---|---|---|
| Ngôn ngữ / runner | TypeScript + **Playwright Test** | Đề khuyến nghị; một runner cho API + Web (+ Appium qua fixture) |
| API | Playwright `request` + client/service layer, `src/api/` (+ `models/`) | Đề bắt buộc client tách khỏi test, token động qua `/api/login` |
| Android | **Appium** (UiAutomator2) + WebdriverIO, trong fixture Playwright | Cùng runner → một report Allure. Đã chạy thật trên emulator từ Ngày 7 |
| Report | Allure cục bộ (devDependency) | Máy không cài Allure; clone về `npm run report` là mở được |
| Song song | 5 luồng mặc định; **project API ≤ 3** | Server Production dùng chung |

## Cấu trúc (theo đề mục H)

`src/pages/` · `src/screens/` · `src/api/` (+`models/`) · `src/tests/{api,web,mobile}/<module>/` · `src/fixtures/` · `src/utils/` (`env.config`, `logger`, `TestDataGenerator`) · `src/setup/` · `capabilities.json` · `test-data/` · `reports/` (không commit) · `.github/workflows/` · `playwright.config.ts` · `tsconfig.json` · `package.json` · `.env.example` · `.gitignore` · `README.md`.

## Lịch sử

| Ngày | Việc |
|---|---|
| 21-12-2026 | Chốt stack; bỏ CRM; dựng `.gitignore`, `.env.example`, `.env`; chưa có `package.json` |
| 21-12-2026 | Ngày 2: dựng khung — `package.json` (Playwright 1.66, TypeScript 7, `allure` 3.34, `allure-playwright`, `webdriverio` 10, `dotenv`), `playwright.config.ts` (project `api`/`web`/`mobile`, workers theo project), `src/{api,fixtures,pages,screens,utils,tests}`, `capabilities.json`, `scripts/run-suites.mjs`; test mẫu `BK_AUTH_TC_106` + web `FRAMEWORK_WEB_SMOKE`; `npm test` xanh 2 lần liên tiếp. Chốt: WebdriverIO chạy trong fixture Playwright (chưa chạy thật với emulator — kiểm ở Ngày 7) |
| 22-12-2026 | Bổ sung theo mục G/H của đề: `BasePage`/`BaseScreen` đủ navigate (web) · click/tap · type · getText · isVisible, mỗi thao tác là `test.step` + log; `TestDataGenerator.phone()`; `src/setup/global-setup.ts`; data-driven `test-data/auth/register-invalid-email.json` (`BK_AUTH_TC_064`, 6 biến thể PASS — `b`–`f` hết nghi vấn `@NeedsVerify`). CI để Ngày 10–11, Page/Screen cụ thể để Ngày 5 và 7 |
| 23 → 28-12-2026 | Script API (43 TC), Web (30 TC), Android (14 TC) + E2E. `src/api/api-changes.ts` và `src/utils/ui-changes.ts` đánh known issue cho TC lệch Expected do API / giao diện đổi |
| 29 → 30-12-2026 | Review V1–V12; thử lại khi dựng / dọn dữ liệu (`base.fixture.ts`); CI + GitHub Pages; `scripts/redact-reports.mjs` che bí mật trong report |
| 31-12-2026 | Bảo trì locator `DashboardPage.welcomeDescription`; RTM có cột Automation |
