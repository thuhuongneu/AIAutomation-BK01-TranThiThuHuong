import { readFileSync } from 'node:fs';
import path from 'node:path';
import { remote } from 'webdriverio';
import { BookDetailScreen } from '../screens/BookDetailScreen';
import { BookFormScreen } from '../screens/BookFormScreen';
import { BookListScreen } from '../screens/BookListScreen';
import { SignInScreen } from '../screens/SignInScreen';
import { env } from '../utils/env.config';
import { TestDataGenerator } from '../utils/TestDataGenerator';
import { test as base, expect } from './base.fixture';

export type MobileDriver = WebdriverIO.Browser;

export interface OwnBook {
  id: string;
  name: string;
  slug: string;
}

interface MobileFixtures {
  driver: MobileDriver;
  bookList: BookListScreen;
  bookDetail: BookDetailScreen;
  bookForm: BookFormScreen;
  /** Đăng nhập TK-A trên app (từ trạng thái vừa mở app). */
  signedInApp: { name: string; email: string };
  /** Tạo sách qua API (app đang lỗi tạo/lưu); tự xoá sau test. */
  createBook: (label: string, token?: string) => Promise<OwnBook>;
}

function loadCapabilities(workerIndex: number): Record<string, unknown> {
  const file = path.resolve('capabilities.json');
  const capabilities = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  return {
    ...capabilities,
    'appium:deviceName': env.androidDeviceName,
    'appium:udid': env.androidDeviceName,
    'appium:appPackage': env.androidAppPackage,
    'appium:appActivity': '.MainActivity',
    'appium:systemPort': 8200 + workerIndex,
  };
}

/**
 * Fixture Android: mỗi test một phiên Appium (UiAutomator2, client WebdriverIO), dữ liệu app được xoá.
 * Ảnh cuối test được đính kèm cho MỌI test (PASS lẫn FAIL).
 */
export const test = base.extend<MobileFixtures>({
  driver: async ({}, use, testInfo) => {
    const url = new URL(env.appiumUrl);
    const driver = await remote({
      hostname: url.hostname,
      port: Number(url.port || 4723),
      path: '/',
      logLevel: 'error',
      // Selector theo mẫu (thẻ sách) khớp nhiều phần tử — lấy phần tử đầu.
      strictSelectors: false,
      capabilities: loadCapabilities(testInfo.workerIndex),
    });
    try {
      await use(driver);
    } finally {
      const failed = testInfo.status !== testInfo.expectedStatus;
      const name = failed ? 'trang_thai_khi_that_bai' : 'trang_thai_cuoi_cua_test';
      // Chụp ảnh lỗi (UiAutomator2 sập) vẫn phải đóng phiên.
      try {
        await testInfo.attach(name, {
          body: Buffer.from(await driver.takeScreenshot(), 'base64'),
          contentType: 'image/png',
        });
      } finally {
        await driver.deleteSession();
      }
    }
  },

  bookList: async ({ driver }, use) => {
    await use(new BookListScreen(driver));
  },

  bookDetail: async ({ driver }, use) => {
    await use(new BookDetailScreen(driver));
  },

  bookForm: async ({ driver }, use) => {
    await use(new BookFormScreen(driver));
  },

  signedInApp: async ({ driver, bookApi }, use) => {
    const { email, password } = env.userA();
    const { name } = await bookApi.meInfo(await bookApi.loginToken(email, password));
    await new SignInScreen(driver).login(email, password);
    await use({ name, email });
  },

  createBook: async ({ bookApi }, use) => {
    const names: string[] = [];
    const ownerToken = () => bookApi.loginToken(env.userA().email, env.userA().password);
    const find = async (name: string): Promise<OwnBook | undefined> => {
      const response = await bookApi.searchBooks({ name: { contains: name } });
      expect(response.status(), 'GET /api/book?search').toBe(200);
      const { list } = (await response.json()) as { list: OwnBook[] };
      return list.find((book) => book.name === name);
    };

    await use(async (label, token) => {
      const name = TestDataGenerator.bookName(label);
      names.push(name);
      const created = await bookApi.createBook(token ?? (await ownerToken()), {
        name,
        status: 'AVAILABLE',
        categories: ['Technology'],
        price: 50_000,
      });
      expect(created.status(), 'POST /api/book').toBe(201);
      const book = await find(name);
      if (!book) {
        throw new Error(`Không tìm thấy sách vừa tạo: ${name}`);
      }
      return book;
    });

    const leftovers: string[] = [];
    for (const name of names) {
      const book = await find(name);
      if (book && (await bookApi.deleteBook(await ownerToken(), book.id)).status() !== 200) {
        leftovers.push(name);
      }
    }
    expect(leftovers, 'Sách test chưa dọn được').toEqual([]);
  },
});

export { expect };
