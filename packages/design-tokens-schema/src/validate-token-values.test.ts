import { describe, it, expect } from 'vitest';
import { validateTokenValues } from './validate-token-values';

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

      expect(issues.length).toBeGreaterThan(0);
      for (const issue of issues) {
        expect(issue.tokenPath).toEqual(['nl', 'button', 'token']);
        expect(issue.path.slice(0, 3)).toEqual(['nl', 'button', 'token']);
      }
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
