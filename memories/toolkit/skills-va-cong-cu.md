# Skills & lệnh dùng cho BK01

> Cập nhật: 21-12-2026 · Nguồn: `CLAUDE.md` mục 5 & 10 + `.claude/skills/` (66 thư mục). Skill tiền tố `skills-` = nền tảng; không tiền tố = workflow gọi bằng `/tên`.

## Lệnh theo chặng của đề

| Chặng | Lệnh |
|---|---|
| 2 Chọn case | `/review-testcases` mode **AUTOMATION** |
| 3 Framework | `/generate-automation-framework` |
| 4 Script | `/generate-automation-from-testcases` → `/generate-automation-api` · `-web` · `-mobile` |
| 5 Review | `/review-automation-code` (REVIEW → FIX) |
| 6 Chạy & xử lý đỏ | `/run-and-fix-tests` · `/analyze-test-report` · `/create-bug-report` · `/analyze-flaky-tests` |
| 7 Bảo trì | `/heal-locators` **hoặc** `/update-automation-from-impact` (ghi trước/sau) |
| 9 Truy vết | `/generate-traceability-matrix` — RTM Book có sẵn trong kit, chỉ cập nhật cột Automation + kết quả, không dựng lại |
| Điểm cộng | `/import-test-results-xray` (+2) |

## Skill nền tảng hay dùng

`skills-qa-automation-engineer` (điều phối) · `skills-framework-architect` (PROJECT_STRUCTURE, CODE_TEMPLATES) · `skills-ui-debug-agent` (inspect web) · `skills-mobile-debug-agent` (Appium MCP) · `skills-smart-locator-agent` · `skills-automation-code-reviewer` · `skills-bug-reporter`.

## MCP dùng được

- **Playwright MCP** — debug web headed (rule: không `browser_resize` vượt cửa sổ).
- **Appium MCP** (`appium_*`) — khảo sát app Android; **cần emulator/thiết bị đang chạy**.
- Server `connectpos*` trong cấu hình toàn cục **không liên quan** repo này — bỏ qua.

## Lưu ý

Các skill của kit viết cho nhiều stack (có Java/Selenium trong ví dụ). Khi sinh code, **luôn ép TypeScript/Playwright/WebdriverIO** theo `CLAUDE.md`. Skill/lệnh cần `scripts/…` → xem [hien-trang-repo-va-cong-cu.md](hien-trang-repo-va-cong-cu.md).
