import { defineConfig } from 'allure';

export default defineConfig({
  name: 'BK01 — Automation hệ thống Book',
  plugins: {
    awesome: {
      options: {
        // Trên CI gộp thành 1 file để tải artifact về là mở được.
        singleFile: Boolean(process.env.CI),
        // Cây report: nền tảng → chức năng → test (tên bắt đầu bằng TC ID).
        groupBy: ['epic', 'feature'],
        defaultSortBy: 'name,asc',
      },
    },
  },
});
