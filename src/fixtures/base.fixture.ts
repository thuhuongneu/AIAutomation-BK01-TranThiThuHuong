import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { BookApi } from '../api/BookApi';
import { env, type Credentials } from '../utils/env.config';
import { createLogger } from '../utils/logger';
import { TestDataGenerator } from '../utils/TestDataGenerator';

const log = createLogger('fixture');

export interface TempAccount extends Credentials {
  name: string;
  id: string;
  token: string;
}

interface Fixtures {
  bookApi: BookApi;
  /** Tạo tài khoản tạm do chính lượt chạy sở hữu; tự xoá sau test bằng token chính chủ. */
  createAccount: (label: string) => Promise<TempAccount>;
}

async function registerAndLogin(api: BookApi, label: string): Promise<TempAccount> {
  const name = TestDataGenerator.name(label);
  const email = TestDataGenerator.email(label);
  const password = TestDataGenerator.password();

  const registered = await api.register({ name, email, password });
  if (registered.status() !== 201) {
    throw new Error(`Đăng ký tài khoản tạm thất bại: ${registered.status()} ${await registered.text()}`);
  }
  const token = await api.loginToken(email, password);
  const info = await api.meInfo(token);
  return { name, email, password, id: info.id, token };
}

export const test = base.extend<Fixtures>({
  bookApi: async ({ request }: { request: APIRequestContext }, use) => {
    await use(new BookApi(request));
  },

  createAccount: async ({ bookApi }, use) => {
    const created: TempAccount[] = [];
    await use(async (label: string) => {
      const account = await registerAndLogin(bookApi, label);
      created.push(account);
      return account;
    });
    for (const account of created.reverse()) {
      const response = await bookApi.deleteUser(account.token, account.id);
      if (response.status() !== 200) {
        log.warn(`Dọn tài khoản ${account.email} không thành công: ${response.status()}`);
      }
    }
  },
});

export { expect, env };
