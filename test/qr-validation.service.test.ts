import { createHmac } from 'node:crypto';
import { describe, expect, test } from 'bun:test';
import { QrValidationService } from '../src/modules/qr-scan/domain/services/qr-validation.service';

const secret = 'test-secret';

function buildCodigoQR(idMaquina: string, pontos: number, when = Date.now()): string {
  const pontosStr = String(pontos);
  const timestampBase36 = Math.floor(when / 1000).toString(36);
  const nonce = 'AB12';
  const payload = `${idMaquina}-${pontosStr}-${timestampBase36}-${nonce}`;
  const signature = createHmac('sha256', secret)
    .update(payload)
    .digest('hex')
    .toUpperCase()
    .substring(0, 6);
  return `${idMaquina}-${pontosStr}-${timestampBase36}-${nonce}-${signature}`;
}

describe('QrValidationService', () => {
  test('accepts a freshly signed code', () => {
    const codigo = buildCodigoQR('M01', 10);
    const result = QrValidationService.validate(codigo, secret);
    expect(result.pontosGanhos).toBe(10);
  });

  test('rejects malformed codes', () => {
    expect(() => QrValidationService.validate('not-a-valid-qr', secret)).toThrow();
  });

  test('rejects bad signatures', () => {
    const codigo = buildCodigoQR('M01', 10).replace(/.$/, '0');
    expect(() => QrValidationService.validate(codigo, secret)).toThrow();
  });

  test('rejects expired codes (>10 min)', () => {
    const old = Date.now() - 11 * 60 * 1000;
    const codigo = buildCodigoQR('M01', 10, old);
    expect(() => QrValidationService.validate(codigo, secret)).toThrow();
  });

  test('rejects out-of-range points', () => {
    const codigo = buildCodigoQR('M01', 9999);
    expect(() => QrValidationService.validate(codigo, secret)).toThrow();
  });
});
