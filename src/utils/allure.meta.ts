import * as allure from 'allure-js-commons';

export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

export interface TestMeta {
  /** Tên hiển thị tiếng Việt mô tả hành vi — không phải tên hàm. */
  title: string;
  description: string;
  severity: Severity;
  /** Mã TC gốc (BK_AUTH_TC_xxx) — gắn qua label `testId` để truy vết RTM. */
  tcId: string;
  tags: string[];
  /** Link bug cho TC @KnownBug (docs/bugs/_book-api/...). */
  issue?: string;
}

/** Gọi ở đầu mỗi test để điền đủ 5 metadata bắt buộc của reporting_rules.md. */
export async function describeTest(meta: TestMeta): Promise<void> {
  await allure.displayName(meta.title);
  await allure.description(meta.description);
  await allure.severity(meta.severity);
  await allure.label('testId', meta.tcId);
  await allure.tags(...meta.tags);
  if (meta.issue) {
    await allure.issue(meta.issue, meta.tcId);
  }
}
