import { it, expect, describe, expectTypeOf } from 'vitest';
import {
  BaseDesignTokenIdentifierSchema,
  type BaseDesignTokenIdentifier,
  BaseDesignTokenSchema,
  type BaseDesignToken,
} from './base-token';

describe('BaseDesignTokenNameSchema', () => {
  it('accepts simple strings', () => {
    for (const fixture of ['a', 'abc', '1', 'dashed-ident', 'snake_ident', '123abc']) {
      const result = BaseDesignTokenIdentifierSchema.safeParse(fixture);
      expect.soft(result.success).toBeTruthy();
      expectTypeOf(result.data!).toEqualTypeOf<BaseDesignTokenIdentifier>();
    }
  });

  it('rejects invalid types', () => {
    for (const fixture of [1, {}]) {
      expect.soft(BaseDesignTokenIdentifierSchema.safeParse(fixture).success).toBeFalsy();
    }
  });

  it('rejects forbidden characters', () => {
    for (const fixture of ['', '$test', '{ref}', 'test.123']) {
      expect.soft(BaseDesignTokenIdentifierSchema.safeParse(fixture).success).toBeFalsy();
    }
  });
});

describe('BaseDesignTokenSchema', () => {
  it('accepts objects with only valid properties', () => {
    const fixture = {
      $description: 'This is an unknown token',
      $type: 'my-token-type',
      $value: 'not-important',
    };
    const result = BaseDesignTokenSchema.safeParse(fixture);
    expect(result.success).toBeTruthy();
    expectTypeOf(result.data!).toEqualTypeOf<BaseDesignToken>();
  });

  describe('$description', () => {
    const fixture = {
      $type: 'unknown',
      $value: 'value',
    };

    it('MUST be a string', () => {
      const token = { ...fixture, $description: 'test' };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
    });

    it('MUST not be null', () => {
      const token = { ...fixture, $description: null };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(false);
    });
  });

  describe('$deprecated', () => {
    const fixture = {
      $type: 'unknown',
      $value: 'value',
    };

    it('MAY be true', () => {
      const token = { ...fixture, $deprecated: true };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
    });

    it('MAY be false', () => {
      const token = { ...fixture, $deprecated: false };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
    });

    it('MAY be a string', () => {
      const token = { ...fixture, $deprecated: 'Use X or Y instead' };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
    });

    it('MUST not be null', () => {
      const token = { ...fixture, $deprecated: null };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(false);
    });

    // NOT SPEC-COMPLIANT: only accepted to support Tokens Studio users
    describe('Tokens Studio object (not spec-compliant)', () => {
      const tokensStudioDeprecated = {
        message: 'Basis-tokens voor font-family zijn uitgebreid. ',
        removeAfter: '31-01-2027',
        replacementToken: '{basis.text.font-family.primary}',
        severity: 'warning',
      };

      it('is accepted', () => {
        const token = { ...fixture, $deprecated: tokensStudioDeprecated };
        expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
      });

      it('is passed through without transforming it to a spec-compliant value', () => {
        const token = { ...fixture, $deprecated: tokensStudioDeprecated };
        expect(BaseDesignTokenSchema.parse(token).$deprecated).toEqual(tokensStudioDeprecated);
      });

      it('is accepted as an empty object', () => {
        const token = { ...fixture, $deprecated: {} };
        expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
      });

      it('rejects an invalid severity', () => {
        const token = { ...fixture, $deprecated: { severity: 'info' } };
        expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(false);
      });

      it('rejects a replacementToken that is not a reference', () => {
        const token = { ...fixture, $deprecated: { replacementToken: 'basis.text.font-family.primary' } };
        expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(false);
      });

      it('rejects a removeAfter that is not DD-MM-YYYY', () => {
        const token = { ...fixture, $deprecated: { removeAfter: '2027-01-31' } };
        expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(false);
      });
    });
  });

  describe('$extensions', () => {
    const fixture = {
      $type: 'unknown',
      $value: 'value',
    };

    it('MAY be an empty record', () => {
      const token = { ...fixture, $extensions: {} };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
    });

    it('MAY be an simple record', () => {
      const token = { ...fixture, $extensions: { test: 1 } };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(true);
    });

    it('MUST not be null', () => {
      const token = { ...fixture, $extensions: null };
      expect(BaseDesignTokenSchema.safeParse(token).success).toEqual(false);
    });
  });

  it('accepts a bare minimum token', () => {
    const fixture = {
      $type: 'unknown',
      $value: 'not-important',
    };
    const result = BaseDesignTokenSchema.safeParse(fixture);
    expect(result.success).toBeTruthy();
    expectTypeOf(result.data!).toEqualTypeOf<BaseDesignToken>();
  });

  it('rejects objects with unknown properties', () => {
    const fixture = {
      'my-token-id': {
        $type: 'my-token-type',
        $value: 'not-important',
        unkown_property: 'unknown',
      },
    };
    const result = BaseDesignTokenSchema.safeParse(fixture);
    expect(result.success).toBeFalsy();
    expectTypeOf(result.data).not.toEqualTypeOf<BaseDesignToken>();
  });

  it('rejects tokens without a $value', () => {
    const fixture = {
      'my-token-id': {
        $type: 'my-token-type',
      },
    };
    const result = BaseDesignTokenSchema.safeParse(fixture);
    expect(result.success).toBeFalsy();
    expectTypeOf(result.data).not.toEqualTypeOf<BaseDesignToken>();
  });

  it('rejects tokens with an invalid ID', () => {
    const fixture = {
      $tokenName: {
        $type: 'my-token-type',
      },
      [Symbol('test')]: {
        $type: 'my-token-type',
      },
    };
    const result = BaseDesignTokenSchema.safeParse(fixture);
    expect(result.success).toBeFalsy();
    expectTypeOf(result.data).not.toEqualTypeOf<BaseDesignToken>();
  });
});
