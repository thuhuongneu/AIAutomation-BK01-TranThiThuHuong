import { defineConfig } from 'allure';

export default defineConfig({
  name: 'BK01 — Automation hệ thống Book',
  plugins: {
    awesome: {
      options: {
        // Cây report: nền tảng → chức năng → test (tên bắt đầu bằng TC ID).
        groupBy: ['epic', 'feature'],
        defaultSortBy: 'name,asc',
      },
    },
  },
});
