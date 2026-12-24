import { describeTest, type Severity } from './allure.meta';

const BUG_DIR = 'docs/bugs/_book-api/auth/web';

/** TC @KnownBug của module AUTH · Web → file bug tương ứng. */
export const AUTH_WEB_KNOWN_BUGS: Record<string, string> = {
  BK_AUTH_TC_131: 'BUG_auth_1798087000_TC131.md',
};

/** Metadata Allure cho TC AUTH · Web; TC @KnownBug tự gắn link bug. */
export async function describeAuthWeb(tcId: string, title: string, severity: Severity): Promise<void> {
  const bugFile = AUTH_WEB_KNOWN_BUGS[tcId];
  await describeTest({
    title,
    description: `${title}. Kỳ vọng đầy đủ theo ${tcId} trong docs/testcases/_book-api/auth/web/.`,
    severity,
    tcId,
    tags: ['Web', 'auth'],
    issue: bugFile ? `${BUG_DIR}/${bugFile}` : undefined,
  });
}
