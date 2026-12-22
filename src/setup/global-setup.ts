import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { env } from '../utils/env.config';

/** Ghi thông tin môi trường cho Allure trước mỗi lần chạy (không chứa tài khoản). */
export default function globalSetup(): void {
  const dir = path.resolve('reports', 'allure-results');
  mkdirSync(dir, { recursive: true });
  const lines = [
    `Web=${env.webBaseUrl}`,
    `API=${env.apiBaseUrl}`,
    `Node=${process.version}`,
    `CI=${process.env.CI ? 'true' : 'false'}`,
  ];
  writeFileSync(path.join(dir, 'environment.properties'), `${lines.join('\n')}\n`, 'utf8');
}
