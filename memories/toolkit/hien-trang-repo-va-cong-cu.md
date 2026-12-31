# Hiện trạng repo và công cụ còn thiếu

> Cập nhật: 31-12-2026 · Nguồn: `ls` gốc repo, `git status`, `CLAUDE.md`. Kiểm lại bằng `git status` (read-only) — ảnh chụp này có thể cũ.

## Repo là gì

Bài cuối khoá **AI Testing Automation** — đề **BK01** (hệ thống Book). Chứa kit (`CLAUDE.md`, `.claude/`), bộ TC Book (`docs/`), bộ nhớ (`memories/`) và framework automation (`src/`, `.github/`). Tài liệu Perfex CRM của kit cũ đã chuyển ra `D:\AI_Testing_Automation_Course\_crm_backup\` (ngoài repo) ngày 21-12-2026 — **không liên quan, đừng đọc**.

## Đã có

`CLAUDE.md` · `.claude/` (7 rules, 66 skills, `playwright-mcp-config.json`, `playwright-mcp-init.cjs`) · `docs/` (chỉ `_book-api/`) · `memories/` · `src/` · `test-data/` · `capabilities.json` · `playwright.config.ts` · `.github/workflows/playwright.yml` · `scripts/` (chỉ `run-suites.mjs`, `redact-reports.mjs`) · `.env.example` · `.env` (cục bộ, ignore) · `README.md`.

## Chưa có

| Thiếu | Hệ quả / việc |
|---|---|
| Công cụ của kit trong `scripts/` (`qi.py`, `design-compare/dc.py`, viewer `bundle.html`, `user-guide/md2html.py`…) | Workflow cần công cụ này **không chạy được**: `/analyze-defect-trends`, `/assess-release-risk`, `/select-regression-tests`, `/compare-ui-from-figma-design`, xuất HTML của `/generate-user-guide`. Gặp thì **báo người dùng, không tự bịa script**. Các chặng chấm điểm của BK01 **không cần** chúng |
| `.mcp.json` ở gốc | `CLAUDE.md` nhắc server `playwright`/`playwright-mobile` khai ở đây nhưng file chưa có. Kiểm cấu hình MCP thật trước khi giả định viewport `1600×750` |
| Python trên máy | `python` trỏ vào Microsoft Store (chưa cài). Có sẵn: Node 24, npm 11, `gh`, `adb` |
| `plans/`, `prompts/` | Không cần cho BK01 (kit có nhưng đề không đòi) |

## Git

Nhánh `main`, remote `origin` = `github.com/thuhuongneu/AIAutomation-BK01-TranThiThuHuong` (public), mỗi chặng một commit. Chỉ commit khi người dùng yêu cầu. `.apk` ở gốc repo đã bị `.gitignore`.
