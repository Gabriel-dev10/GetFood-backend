import { describe, expect, test } from 'bun:test';
import { CodigoOffline } from '../src/modules/resgate/domain/value-objects/codigo-offline.vo';

describe('CodigoOffline value object', () => {
  test('format follows IDS-NNNN-SSSS pattern', () => {
    const codigo = CodigoOffline.generate(7, 'test-secret').value;
    expect(codigo).toMatch(/^\d{3}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });

  test('starts with padded recompensa id', () => {
    const codigo = CodigoOffline.generate(42, 'test-secret').value;
    expect(codigo.startsWith('042-')).toBe(true);
  });
});
