import { appendFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const LOG_DIR = path.resolve('reports', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'run.log');

type Level = 'INFO' | 'WARN' | 'ERROR';

function write(level: Level, scope: string, message: string): void {
  mkdirSync(LOG_DIR, { recursive: true });
  appendFileSync(LOG_FILE, `${new Date().toISOString()} [${level}] [${scope}] ${message}\n`, 'utf8');
}

export function createLogger(scope: string) {
  return {
    info: (message: string) => write('INFO', scope, message),
    warn: (message: string) => write('WARN', scope, message),
    error: (message: string) => write('ERROR', scope, message),
  };
}
