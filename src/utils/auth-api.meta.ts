import { describeTest, type Severity } from './allure.meta';

const BUG_DIR = 'docs/bugs/_book-api/auth/api';

/** TC @KnownBug của module AUTH · API → file bug tương ứng. */
export const AUTH_API_KNOWN_BUGS: Record<string, string> = {
  BK_AUTH_TC_080: 'BUG_auth_1798022829_TC080.md',
};

/** Metadata Allure cho TC AUTH · API; TC @KnownBug tự gắn link bug. */
export async function describeAuthApi(tcId: string, title: string, severity: Severity): Promise<void> {
  const bugFile = AUTH_API_KNOWN_BUGS[tcId];
  await describeTest({
    title,
    description: `${title}. Kỳ vọng đầy đủ theo ${tcId} trong docs/testcases/_book-api/auth/api/.`,
    severity,
    tcId,
    tags: ['API', 'auth'],
    issue: bugFile ? `${BUG_DIR}/${bugFile}` : undefined,
  });
}
