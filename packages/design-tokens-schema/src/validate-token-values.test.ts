import { describe, it, expect } from 'vitest';
import { validateTokenValues } from './validate-token-values';
import { ERROR_CODES, INVALID_VALUE_REASONS, type InvalidTokenValueIssue } from './validation-issue';

const collectIssues = (root: unknown) => {
  const issues: { path: PropertyKey[]; tokenPath: string[] }[] = [];
  validateTokenValues(root, (issue, tokenPath) => {
    issues.push({ path: issue.path, tokenPath });
  });
  return issues;
};

const zero = { unit: 'px', value: 0 };
const black = { alpha: 1, colorSpace: 'srgb', components: [0, 0, 0] };

describe('validateTokenValues', () => {
  describe.each([
    {
      invalid: { unit: 'em', value: 1 },
      type: 'dimension',
      valid: { unit: 'rem', value: 1 },
    },
    {
      invalid: { unit: 'px', value: 200 },
      type: 'duration',
      valid: { unit: 'ms', value: 200 },
    },
    {
      invalid: 42,
      type: 'fontFamily',
      valid: ['Arial', 'sans-serif'],
    },
    {
      invalid: '1.5',
      type: 'number',
      valid: 1.5,
    },
    {
      invalid: '#000',
      type: 'color',
      valid: black,
    },
    {
      invalid: { blur: zero, color: black, offsetX: '-{a.b}', offsetY: zero, spread: zero },
      type: 'shadow',
      valid: { blur: zero, color: black, offsetX: zero, offsetY: zero, spread: zero },
    },
  ])('$type', ({ invalid, type, valid }) => {
    it('accepts a valid value', () => {
      expect(collectIssues({ nl: { button: { token: { $type: type, $value: valid } } } })).toEqual([]);
    });

    it('accepts a reference', () => {
      expect(collectIssues({ nl: { button: { token: { $type: type, $value: '{basis.token}' } } } })).toEqual([]);
    });

    it('flags an invalid value with the full path to the token', () => {
      const issues = collectIssues({ nl: { button: { token: { $type: type, $value: invalid } } } });

      expect(issues).toEqual([{ path: ['nl', 'button', 'token', '$value'], tokenPath: ['nl', 'button', 'token'] }]);
    });
  });

  describe('reports what is wrong', () => {
    const getIssue = (type: string, value: unknown) => {
      const issues: InvalidTokenValueIssue[] = [];
      validateTokenValues({ nl: { token: { $type: type, $value: value } } }, (issue) => issues.push(issue));
      expect(issues).toHaveLength(1);
      return issues[0];
    };

    // Input as `upgradeLegacyTokens` leaves it: numbers and dimensions become `{ value, unit }`
    it.each([
      ['dimension', { unit: '', value: 0 }, '0px'],
      ['dimension', { unit: '', value: 16 }, '16px'],
      ['dimension', { value: 16 }, '16px'],
      ['duration', { unit: '', value: 200 }, '200s'],
    ])('%s %j: missing unit, suggests %s', (type, value, suggestion) => {
      expect(getIssue(type, value)).toMatchObject({
        ERROR_CODE: ERROR_CODES.INVALID_TOKEN_VALUE,
        path: ['nl', 'token', '$value'],
        reason: INVALID_VALUE_REASONS.MISSING_UNIT,
        suggestion,
        tokenType: type,
      });
    });

    it('does not suggest a value when the missing-unit value is not a number', () => {
      const issue = getIssue('dimension', { value: '16' });
      expect(issue).toMatchObject({ reason: INVALID_VALUE_REASONS.MISSING_UNIT });
      expect(issue.suggestion).toBeUndefined();
    });

    it.each([
      ['dimension', { unit: 'em', value: 1 }, 'em', ['px', 'rem']],
      ['dimension', { unit: '%', value: 100 }, '%', ['px', 'rem']],
      ['dimension', { unit: 'vh', value: 80 }, 'vh', ['px', 'rem']],
      ['duration', { unit: 'px', value: 200 }, 'px', ['s', 'ms']],
    ])('%s %j: unsupported unit %s', (type, value, unit, allowedUnits) => {
      expect(getIssue(type, value)).toMatchObject({
        allowedUnits,
        reason: INVALID_VALUE_REASONS.UNSUPPORTED_UNIT,
        unit,
      });
    });

    it.each([
      ['dimension', 'abc'],
      ['dimension', '{a} * -1'],
      ['color', 'not-a-color'],
      ['fontFamily', 42],
      ['number', '1.5'],
      ['dimension', { unit: 'px', value: '16' }],
    ])('%s %j: invalid', (type, value) => {
      expect(getIssue(type, value)).toMatchObject({ reason: INVALID_VALUE_REASONS.INVALID, tokenType: type });
    });
  });

  it('does not flag tokens with a $type that has no dedicated schema', () => {
    expect(collectIssues({ nl: { link: { cursor: { $type: 'cursor', $value: 'anything goes' } } } })).toEqual([]);
  });

  it('does not check token-like objects inside $extensions', () => {
    const root = {
      nl: {
        button: {
          color: {
            $extensions: { 'some.extension': { $type: 'dimension', $value: 'not a dimension' } },
            $type: 'color',
            $value: black,
          },
        },
      },
    };

    expect(collectIssues(root)).toEqual([]);
  });
});
