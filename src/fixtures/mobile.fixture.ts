import { readFileSync } from 'node:fs';
import path from 'node:path';
import { remote } from 'webdriverio';
import { test as base } from './base.fixture';
import { env } from '../utils/env.config';

export type MobileDriver = WebdriverIO.Browser;

function loadCapabilities(workerIndex: number): Record<string, unknown> {
  const file = path.resolve('capabilities.json');
  const capabilities = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  return {
    ...capabilities,
    'appium:deviceName': env.androidDeviceName,
    'appium:udid': env.androidDeviceName,
    'appium:appPackage': env.androidAppPackage,
    'appium:systemPort': 8200 + workerIndex,
  };
}

/**
 * Fixture Android: mỗi worker một phiên Appium (UiAutomator2, client WebdriverIO).
 * Ảnh cuối test được đính kèm cho MỌI test (PASS lẫn FAIL).
 */
export const test = base.extend<{ driver: MobileDriver }>({
  driver: async ({}, use, testInfo) => {
    const url = new URL(env.appiumUrl);
    const driver = await remote({
      hostname: url.hostname,
      port: Number(url.port || 4723),
      path: '/',
      logLevel: 'error',
      capabilities: loadCapabilities(testInfo.workerIndex),
    });
    try {
      await use(driver);
    } finally {
      const failed = testInfo.status !== testInfo.expectedStatus;
      const name = failed ? 'trang_thai_khi_that_bai' : 'trang_thai_cuoi_cua_test';
      await testInfo.attach(name, {
        body: Buffer.from(await driver.takeScreenshot(), 'base64'),
        contentType: 'image/png',
      });
      await driver.deleteSession();
    }
  },
});

export { expect } from './base.fixture';
