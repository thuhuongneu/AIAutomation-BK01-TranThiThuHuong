import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { describeTest, repoLink, type Severity } from './allure.meta';
import { markUiChanged } from './ui-changes';

const NOTES = 'docs/testcases/_book-api/book/review/execution_notes_mobile_20261225.md';

/** Metadata Allure cho TC BOOK · Android. */
export async function describeBookMobile(tcId: string, title: string, severity: Severity, issue?: string): Promise<void> {
  await describeTest({
    title,
    description: `${title}. Kỳ vọng đầy đủ theo ${tcId} trong docs/testcases/_book-api/book/mobile/.`,
    severity,
    tcId,
    tags: ['Android', 'book'],
    issue,
  });
}

/** Giao diện app đã đổi so với Expected: gọi ngay trước assertion bị lệch. */
export function markAppChanged(isRecordedNewBehaviour: boolean): void {
  markUiChanged(isRecordedNewBehaviour, NOTES);
}

/** TC @KnownBug: chỉ đánh known issue khi đúng triệu chứng lỗi còn tái hiện. */
export async function markKnownBug(isReproduced: boolean, ambId: string, path: string): Promise<void> {
  await allure.issue(repoLink(path), ambId);
  if (isReproduced) {
    test.fail(true, `@KnownBug — ${ambId} — ${path}`);
  }
}
