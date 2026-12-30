# Allure report

> Cập nhật: 30-12-2026 · Trạng thái: đã cài và chạy được. `npm run report` = che bí mật (`report:build`) → `allure open`. Nguồn quy tắc: [reporting_rules.md](../../.claude/rules/reporting_rules.md)

## Yêu cầu của đề

- Allure **cài cục bộ** trong project (devDependency `allure`, Allure 3 chạy thuần Node) — **cấm** hướng dẫn cài lên máy (`scoop/brew/choco`). Clone về chạy `npm run report` là mở được.
- Metadata mỗi test: **tên tiếng Việt** mô tả hành vi · Description · Severity · Tags · label **`testId`** (= TC ID gốc).
- Body có step `Arrange:` / `Act:` / `Assert:` tiếng Việt, không phẳng.
- Screenshot cuối **mọi** test: PASS → `trang_thai_cuoi_cua_test`, FAIL → `trang_thai_khi_that_bai`; chụp trong teardown/fixture.
- **Cấm** attachment `stdout`/`stderr` (không `console.log` trong test; dùng logger).
- Output gom vào `reports/` (`allure-results`, `allure-report`, `html`, `logs`, `screenshots`) — `.gitignore` chặn `reports/`.

## Cấu hình dự kiến

`playwright.config.ts`: reporter `['html',{outputFolder:'reports/html'}]` + `['allure-playwright',{resultsDir:'reports/allure-results'}]`, `outputDir:'reports/test-artifacts'`. Output `allurerc.mjs` → `reports/allure-report`. Script `npm run report` = `allure generate` + `allure open`.

## Cần nhớ khi viết test

TC `@KnownBug` phải thấy rõ trong report là known issue (không lẫn vào pass rate). Ảnh trong `reports/screenshots/` chụp hệ thống thật nên **không commit**.
