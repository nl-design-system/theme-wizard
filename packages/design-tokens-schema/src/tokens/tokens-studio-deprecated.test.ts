import { describe, it, expect } from 'vitest';
import { TokensStudioDeprecatedSchema } from './tokens-studio-deprecated';

// NOT SPEC-COMPLIANT: these tests cover the Tokens Studio `$deprecated` object, which we only accept to support Tokens Studio users
describe('TokensStudioDeprecatedSchema', () => {
  const fullFixture = {
    message: 'Basis-tokens voor font-family zijn uitgebreid. ',
    removeAfter: '31-01-2027',
    replacementToken: '{basis.text.font-family.primary}',
    severity: 'warning',
  };

  it('accepts the full Tokens Studio shape', () => {
    expect(TokensStudioDeprecatedSchema.safeParse(fullFixture).success).toBe(true);
  });

  it('passes the value through unchanged', () => {
    const result = TokensStudioDeprecatedSchema.parse(fullFixture);
    expect(result).toEqual(fullFixture);
  });

  it('passes unknown properties through unchanged', () => {
    const fixture = { ...fullFixture, futureProperty: 'keep me' };
    expect(TokensStudioDeprecatedSchema.parse(fixture)).toEqual(fixture);
  });

  it('accepts an empty object because all fields are optional', () => {
    expect(TokensStudioDeprecatedSchema.safeParse({}).success).toBe(true);
  });

  it.each(['message', 'removeAfter', 'replacementToken', 'severity'] as const)('accepts a single %s', (key) => {
    expect(TokensStudioDeprecatedSchema.safeParse({ [key]: fullFixture[key] }).success).toBe(true);
  });

  describe('severity', () => {
    it.each(['warning', 'error'])('accepts %s', (severity) => {
      expect(TokensStudioDeprecatedSchema.safeParse({ severity }).success).toBe(true);
    });

    it.each(['info', 'WARNING', '', 1, null])('rejects %s', (severity) => {
      expect(TokensStudioDeprecatedSchema.safeParse({ severity }).success).toBe(false);
    });
  });

  describe('message', () => {
    it('accepts an empty string', () => {
      expect(TokensStudioDeprecatedSchema.safeParse({ message: '' }).success).toBe(true);
    });

    it.each([1, true, null, {}])('rejects non-string %s', (message) => {
      expect(TokensStudioDeprecatedSchema.safeParse({ message }).success).toBe(false);
    });
  });

  describe('replacementToken', () => {
    it.each(['{color}', '{basis.text.font-family.primary}'])('accepts reference %s', (replacementToken) => {
      expect(TokensStudioDeprecatedSchema.safeParse({ replacementToken }).success).toBe(true);
    });

    it.each([
      'basis.text.font-family.primary',
      '{basis.text}.primary',
      '{}',
      '{basis..primary}',
      '{$basis.text}',
      '',
      1,
      null,
    ])('rejects non-reference %s', (replacementToken) => {
      expect(TokensStudioDeprecatedSchema.safeParse({ replacementToken }).success).toBe(false);
    });
  });

  describe('removeAfter', () => {
    it.each(['31-01-2027', '01-12-2026', '29-02-2028'])('accepts DD-MM-YYYY date %s', (removeAfter) => {
      expect(TokensStudioDeprecatedSchema.safeParse({ removeAfter }).success).toBe(true);
    });

    it.each([
      '2027-01-31', // YYYY-MM-DD
      '1-1-2027', // missing leading zeros
      '31/01/2027', // wrong separator
      '31-01-27', // two-digit year
      '32-01-2027', // day out of range
      '31-13-2027', // month out of range
      '29-02-2027', // not a leap year
      '31-04-2027', // April has 30 days
      '00-01-2027',
      '',
      20270131,
      null,
    ])('rejects %s', (removeAfter) => {
      expect(TokensStudioDeprecatedSchema.safeParse({ removeAfter }).success).toBe(false);
    });
  });

  it('rejects non-objects', () => {
    for (const fixture of [null, [], 'warning', 1]) {
      expect.soft(TokensStudioDeprecatedSchema.safeParse(fixture).success).toBe(false);
    }
  });
});
