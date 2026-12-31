import { basename } from 'node:path';
import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';

const REPO_BLOB_URL = 'https://github.com/thuhuongneu/AIAutomation-BK01-TranThiThuHuong/blob/main';

export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

export interface TestMeta {
  /** Tên hiển thị tiếng Việt mô tả hành vi — không phải tên hàm. */
  title: string;
  description: string;
  severity: Severity;
  /** Mã TC gốc (BK_AUTH_TC_xxx) — gắn qua label `testId` để truy vết RTM. */
  tcId: string;
  tags: string[];
  /** Đường dẫn trong repo tới file bug của TC @KnownBug (docs/bugs/_book-api/...). */
  issue?: string;
}

/** Report mở ở ngoài repo (GitHub Pages, artifact) nên link phải là URL đầy đủ, đường dẫn trong repo sẽ bị 404. */
export function repoLink(path: string): string {
  return `${REPO_BLOB_URL}/${path}`;
}

/** Nhóm chức năng trong report theo tên file spec; số đầu giữ thứ tự luồng người dùng. */
const FEATURES: [prefix: string, feature: string][] = [
  ['register', '1. Đăng ký'],
  ['login', '2. Đăng nhập · Đăng xuất'],
  ['session', '3. Phiên làm việc (token, đăng xuất)'],
  ['profile', '4. Hồ sơ · Đổi mật khẩu'],
  ['book-list', '5. Sách · Danh sách, chi tiết, chế độ khách'],
  ['book-filter', '6. Sách · Sắp xếp, tìm, lọc, mất mạng'],
  ['book-delete', '7. Sách · Xoá'],
  ['e2e', '8. E2E liên nền tảng'],
];

/** Gọi ở đầu mỗi test để điền đủ 5 metadata bắt buộc của reporting_rules.md. */
export async function describeTest(meta: TestMeta): Promise<void> {
  const file = basename(test.info().file);
  const feature = FEATURES.find(([prefix]) => file.startsWith(prefix))?.[1] ?? file;
  await allure.epic(['API', 'E2E', 'Android'].find((tag) => meta.tags.includes(tag)) ?? 'Web');
  await allure.feature(feature);
  // TC ID đứng đầu tên để report xếp theo mã.
  await allure.displayName(`${meta.tcId} · ${meta.title}`);
  await allure.description(meta.description);
  await allure.severity(meta.severity);
  await allure.label('testId', meta.tcId);
  await allure.tags(...meta.tags);
  if (meta.issue) {
    await allure.issue(repoLink(meta.issue), meta.tcId);
  }
}
