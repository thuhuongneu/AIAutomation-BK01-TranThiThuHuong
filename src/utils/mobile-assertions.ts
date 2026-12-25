import { expect } from '@playwright/test';
import type { MobileElement } from '../screens/BaseScreen';

const TIMEOUT_MS = 20_000;

export async function expectShown(target: MobileElement, message: string): Promise<void> {
  await expect.poll(() => target.isDisplayed(), { message, timeout: TIMEOUT_MS }).toBe(true);
}

export async function expectAbsent(target: MobileElement, message: string): Promise<void> {
  await expect.poll(() => target.isExisting(), { message, timeout: TIMEOUT_MS }).toBe(false);
}
