import { randomUUID } from 'node:crypto';

export function generateUUID(length = 12): string {
  return randomUUID().replace(/-/g, '').slice(0, length);
}
