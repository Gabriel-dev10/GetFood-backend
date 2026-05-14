import { describe, expect, test } from 'bun:test';
import { Nivel } from '../src/modules/user/domain/value-objects/nivel.vo';

describe('Nivel value object', () => {
  test('starts at level 1 with no points', () => {
    const n = Nivel.fromPontos(0).data;
    expect(n.nivel).toBe(1);
    expect(n.inicioNivel).toBe(0);
  });

  test('reaches level 2 at 50 accumulated points', () => {
    const n = Nivel.fromPontos(50).data;
    expect(n.nivel).toBe(2);
  });

  test('progress is between 0 and 100', () => {
    const n = Nivel.fromPontos(120).data;
    expect(n.porcentagem).toBeGreaterThanOrEqual(0);
    expect(n.porcentagem).toBeLessThanOrEqual(100);
  });
});
