import * as dotenv from 'dotenv';

dotenv.config({ quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Thiếu biến môi trường ${name} — điền vào file .env (xem .env.example)`);
  }
  return value.trim();
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== '' ? value.trim() : fallback;
}

function toInt(name: string, fallback: number): number {
  const parsed = Number.parseInt(optional(name, String(fallback)), 10);
  return Number.isNaN(parsed) || parsed < 1 ? fallback : parsed;
}

export interface Credentials {
  email: string;
  password: string;
}

export const env = {
  webBaseUrl: optional('WEB_BASE_URL', 'https://book.anhtester.com'),
  apiBaseUrl: optional('API_BASE_URL', 'https://book.anhtester.com'),
  dataPrefix: optional('DATA_PREFIX', 'bk01_huong'),
  workers: toInt('WORKERS', 5),
  apiWorkers: toInt('API_WORKERS', 3),
  apiSlaMs: toInt('API_SLA_MS', 5000),
  appiumUrl: optional('APPIUM_URL', 'http://127.0.0.1:4723'),
  androidDeviceName: optional('ANDROID_DEVICE_NAME', 'emulator-5554'),
  androidAppPackage: optional('ANDROID_APP_PACKAGE', 'com.anhtester.book'),
  userA: (): Credentials => ({ email: required('USER_A_EMAIL'), password: required('USER_A_PASSWORD') }),
  userB: (): Credentials => ({ email: required('USER_B_EMAIL'), password: required('USER_B_PASSWORD') }),
  lockedUser: (): Credentials => ({ email: required('LOCKED_USER_EMAIL'), password: required('LOCKED_USER_PASSWORD') }),
};
