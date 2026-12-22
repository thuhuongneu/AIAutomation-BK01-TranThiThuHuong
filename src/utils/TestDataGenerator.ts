import { randomBytes } from 'node:crypto';
import { env } from './env.config';

/**
 * Sinh dữ liệu duy nhất + truy vết được: [prefix]_[testName]_[timestamp]_[random].
 * Mọi bản ghi do test tạo đều mang DATA_PREFIX để nhận ra và dọn.
 */
export class TestDataGenerator {
  static slug(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24);
  }

  static token(): string {
    return `${Date.now()}_${randomBytes(2).toString('hex')}`;
  }

  static email(testName: string): string {
    return `${env.dataPrefix}_${this.slug(testName)}_${this.token()}@auto.test`;
  }

  static name(testName: string): string {
    return `Auto ${this.slug(testName)} ${this.token()}`;
  }

  /** Số di động VN dạng 09xxxxxxxx, khác nhau giữa các lần gọi. */
  static phone(): string {
    const digits = (randomBytes(4).readUInt32BE(0) % 100_000_000).toString().padStart(8, '0');
    return `09${digits}`;
  }

  static password(): string {
    return `Auto@${randomBytes(3).toString('hex')}1`;
  }

  static bookName(testName: string): string {
    return `${env.dataPrefix} ${this.slug(testName)} ${this.token()}`;
  }
}
