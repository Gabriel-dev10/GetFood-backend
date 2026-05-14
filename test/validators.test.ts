import { describe, expect, test } from 'bun:test';
import {
  validateCPF,
  validateEmail,
  validateTelefone,
} from '../src/shared/utils/validators.util';

describe('Validators (server-side)', () => {
  test('validateEmail accepts valid emails', () => {
    expect(validateEmail('test@example.com')).toBe(true);
    expect(validateEmail('user.name@domain.co.uk')).toBe(true);
    expect(validateEmail('invalid-email')).toBe(false);
    expect(validateEmail('test@')).toBe(false);
  });

  test('validateCPF accepts valid CPFs', () => {
    expect(validateCPF('123.456.789-09')).toBe(true);
    expect(validateCPF('111.222.333-44')).toBe(false);
    expect(validateCPF('12345678909')).toBe(true);
    expect(validateCPF('00000000000')).toBe(false);
  });

  test('validateTelefone accepts valid formats', () => {
    expect(validateTelefone('(21) 99999-9999')).toBe(true);
    expect(validateTelefone('21999999999')).toBe(true);
    expect(validateTelefone('123')).toBe(false);
  });
});
