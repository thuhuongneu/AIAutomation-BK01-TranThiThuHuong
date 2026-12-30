import { appendFileSync, mkdirSync } from 'node:fs';
import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { ApiRecorder } from '../api/ApiRecorder';
import { BookApi } from '../api/BookApi';
import { env, type Credentials } from '../utils/env.config';
import { TestDataGenerator } from '../utils/TestDataGenerator';

export interface TempAccount extends Credentials {
  name: string;
  id: string;
  token: string;
}

interface Fixtures {
  bookApi: BookApi;
  /** Tạo tài khoản tạm do chính lượt chạy sở hữu; bookApi tự xoá sau test. */
  createAccount: (label: string, password?: string) => Promise<TempAccount>;
}

function writeLedger(line: string): void {
  mkdirSync('reports/logs', { recursive: true });
  appendFileSync('reports/logs/accounts.log', `${new Date().toISOString()} ${line}\n`, 'utf8');
}

/**
 * Chỉ dùng cho bước dựng dữ liệu (Arrange), không dùng cho request mà TC đang kiểm:
 * server dùng chung có lúc trả 500, 400 hoặc 401 cho token vừa cấp. Mỗi lần thử lại được ghi vào accounts.log.
 */
async function withSetupRetry<T>(label: string, setup: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await setup();
    } catch (error) {
      if (attempt >= attempts) {
        throw error;
      }
      writeLedger(`SETUP_RETRY_${attempt} ${label}: ${(error as Error).message.split('\n')[0]}`);
    }
  }
}

/** Xoá mọi tài khoản mà test đăng ký được (201), bằng token của chính tài khoản đó. */
async function cleanupAccounts(api: BookApi): Promise<void> {
  const leftovers: string[] = [];
  for (const { email, passwords, deletedByTest, optional } of [...api.recorder.registered].reverse()) {
    writeLedger(`CREATED ${email}`);
    if (deletedByTest) {
      writeLedger(`DELETED_BY_TEST ${email}`);
      continue;
    }
    // Thử tối đa 2 lần: server dùng chung có lúc trả 401 cho token vừa cấp.
    let removed = false;
    for (let attempt = 1; attempt <= 2 && !removed; attempt += 1) {
      let login = await api.login({ email, password: passwords[0] });
      for (const password of passwords.slice(1)) {
        if (login.status() !== 200) {
          login = await api.login({ email, password });
        }
      }
      if (login.status() !== 200 && optional) {
        writeLedger(`NOT_CREATED_${login.status()} ${email}`);
        removed = true;
        continue;
      }
      if (login.status() !== 200) {
        writeLedger(`LOGIN_${login.status()} ${email}`);
        continue;
      }
      const { accessToken } = (await login.json()) as { accessToken: string };
      const info = await api.meInfo(accessToken);
      const response = await api.deleteUser(accessToken, info.id);
      writeLedger(`DELETE_${response.status()} ${email}`);
      removed = response.status() === 200;
    }
    if (!removed) {
      leftovers.push(email);
    }
  }
  expect(leftovers, 'Tài khoản test chưa dọn được').toEqual([]);
}

export const test = base.extend<Fixtures>({
  bookApi: async ({ playwright }, use, testInfo) => {
    const recorder = new ApiRecorder();
    const contexts: APIRequestContext[] = [];
    const api = new BookApi(async () => {
      const context = await playwright.request.newContext();
      contexts.push(context);
      return context;
    }, recorder);
    await use(api);
    try {
      await cleanupAccounts(api);
    } finally {
      await testInfo.attach('request_response', {
        body: recorder.exchanges.join('\n\n'),
        contentType: 'text/plain',
      });
      await Promise.all(contexts.map((context) => context.dispose()));
    }
  },

  createAccount: async ({ bookApi }, use) => {
    await use((label, password = TestDataGenerator.password()) =>
      withSetupRetry(label, async () => {
        // Email mới ở mỗi lần thử; tài khoản nào đã đăng ký được vẫn do teardown dọn.
        const name = TestDataGenerator.name(label);
        const email = TestDataGenerator.email(label);
        const registered = await bookApi.register({ name, email, password });
        if (registered.status() !== 201) {
          throw new Error(`Đăng ký tài khoản tạm thất bại: ${registered.status()} ${await registered.text()}`);
        }
        const token = await bookApi.loginToken(email, password);
        const info = await bookApi.meInfo(token);
        return { name, email, password, id: info.id, token };
      }),
    );
  },
});

export { expect, env };
