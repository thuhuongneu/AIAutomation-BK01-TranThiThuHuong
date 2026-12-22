import { spawnSync } from 'node:child_process';

// Chạy lần lượt API (≤ 3 luồng) rồi Web (5 luồng); mobile cần emulator nên chạy riêng: npm run test:mobile
const projects = ['api', 'web'];
let exitCode = 0;

for (const project of projects) {
  const result = spawnSync('npx', ['playwright', 'test', `--project=${project}`], {
    stdio: 'inherit',
    shell: true,
  });
  if ((result.status ?? 1) !== 0) {
    exitCode = result.status ?? 1;
  }
}

process.exit(exitCode);
