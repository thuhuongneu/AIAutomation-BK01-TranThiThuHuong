import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import * as dotenv from 'dotenv';

// Che email/mật khẩu test và JWT trong allure-results trước khi sinh report.
// Playwright ghi giá trị của fill() vào tên step và error-context, nên phải che sau khi chạy.
dotenv.config({ quiet: true });

// Mặc định reports/allure-results; truyền đường dẫn khác khi dựng report riêng (VD Android).
const RESULTS_DIR = path.resolve(process.argv[2] ?? path.join('reports', 'allure-results'));
const SECRET_NAMES = [
  'USER_A_EMAIL',
  'USER_A_PASSWORD',
  'USER_B_EMAIL',
  'USER_B_PASSWORD',
  'LOCKED_USER_EMAIL',
  'LOCKED_USER_PASSWORD',
];
// Khoá định danh của Allure: sửa là mất liên kết tới attachment/container.
const ID_KEYS = new Set(['uuid', 'source', 'children', 'historyId', 'testCaseId']);
const TEXT_FILES = new Set(['.txt', '.md', '.html', '.properties']);
const JWT = /eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g;

const secrets = SECRET_NAMES.map((name) => process.env[name]?.trim()).filter(Boolean);

function redact(text) {
  return secrets.reduce((result, secret) => result.replaceAll(secret, '***'), text).replace(JWT, '***');
}

function redactJson(value, key) {
  if (ID_KEYS.has(key)) {
    return value;
  }
  if (typeof value === 'string') {
    return redact(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactJson(item, key));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, redactJson(item, name)]));
  }
  return value;
}

if (existsSync(RESULTS_DIR)) {
  let changed = 0;
  for (const name of readdirSync(RESULTS_DIR)) {
    const extension = path.extname(name);
    if (extension !== '.json' && !TEXT_FILES.has(extension)) {
      continue;
    }
    const file = path.join(RESULTS_DIR, name);
    const before = readFileSync(file, 'utf8');
    const after =
      extension === '.json' ? JSON.stringify(redactJson(JSON.parse(before))) : redact(before);
    const same = extension === '.json' ? after === JSON.stringify(JSON.parse(before)) : after === before;
    if (!same) {
      writeFileSync(file, after, 'utf8');
      changed += 1;
    }
  }
  process.stdout.write(`Đã che dữ liệu bí mật trong ${changed} file của allure-results\n`);
}
