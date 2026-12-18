import {
  ERROR_CODES,
  INVALID_VALUE_REASONS,
  type ThemeValidationIssue,
} from '@nl-design-system-community/design-tokens-schema';
import { html, render, type TemplateResult } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createContrastIssue, createInvalidRefIssue } from '../../test/utils';
import { provideTokenUrlResolver } from '../contexts/token-url';
import ValidationIssue from '../lib/ValidationIssue';

// Mock the t function BEFORE importing messages to avoid circular dependency
vi.mock('./index', () => ({
  default: {},
  t: vi.fn((key: string, params?: Record<string, unknown>) => {
    if (key === 'validation.issue.invalidContrastWith') {
      const token = (params as { token: string })?.token || '';
      return html`<strong>${token}</strong>`;
    }
    if (key === 'validation.issue.contrastValue') {
      return `Contrast: ${(params as { value: string })?.value || ''}`;
    }
    if (key === 'validation.issue.minimalNeeded') {
      return `Minimaal vereist: ${(params as { value: string })?.value || ''}`;
    }
    return key;
  }),
}));

import { en, nl } from './messages';

describe('messages', () => {
  describe('formatNumber', () => {
    it('formats numbers correctly through message functions', () => {
      const result = nl.validation.error[ERROR_CODES.INSUFFICIENT_CONTRAST].message(
        createContrastIssue({ actual: 2.456225586, minimum: 4.51235478 }),
      );
      expect(result).toBeDefined();
      expect(result.strings).toBeDefined();
      const textValues = result.values.filter((value) => typeof value === 'string') as string[];
      expect(textValues.some((value) => value.includes('2,46'))).toBe(true);
      expect(textValues.some((value) => value.includes('4,5'))).toBe(true);
    });

    it('returns empty string when value is undefined', () => {
      const result = nl.validation.error[ERROR_CODES.INSUFFICIENT_CONTRAST].message(
        createContrastIssue({ actual: undefined, minimum: undefined }),
      );
      expect(result).toBeDefined();
      expect(result.strings).toBeDefined();
      const textValues = result.values.filter((value) => typeof value === 'string') as string[];
      expect(textValues.some((value) => value.includes('undefined'))).toBe(false);
    });
  });

  describe.each([
    {
      contrastLabel: 'Onvoldoende contrast',
      invalidRefLabel: 'Ongeldige referentie',
      locale: 'nl',
      messages: nl,
      unknownMsg: 'Onbekende fout opgetreden',
    },
    {
      contrastLabel: 'Insufficient contrast',
      invalidRefLabel: 'Invalid reference',
      locale: 'en',
      messages: en,
      unknownMsg: 'Unknown error',
    },
  ])('locale messages', ({ contrastLabel, invalidRefLabel, messages, unknownMsg }) => {
    it('has correct unknown message', () => {
      expect(messages.unknown).toBe(unknownMsg);
    });

    describe('validation.error.INSUFFICIENT_CONTRAST', () => {
      it('has correct label', () => {
        expect(messages.validation.error[ERROR_CODES.INSUFFICIENT_CONTRAST].label).toBe(contrastLabel);
      });

      it('message returns TemplateResult', () => {
        const result = messages.validation.error[ERROR_CODES.INSUFFICIENT_CONTRAST].message(createContrastIssue());
        expect(result).toBeDefined();
        expect(result.strings).toBeDefined();
        expect(result.values.includes('test.path')).not.toBe(true);
      });
    });

    describe('validation.error.INVALID_REF', () => {
      it('has correct label', () => {
        expect(messages.validation.error[ERROR_CODES.INVALID_REF].label).toBe(invalidRefLabel);
      });

      it('message returns TemplateResult with path in values', () => {
        const result = messages.validation.error[ERROR_CODES.INVALID_REF].message(createInvalidRefIssue());
        expect(result).toBeDefined();
        expect(result.strings).toBeDefined();
        expect(result.values.includes('test.path')).toBe(true);
      });
    });

    describe('validation.issue', () => {
      const renderMessage = (result: TemplateResult): HTMLElement => {
        const container = document.createElement('div');
        render(result, container);
        return container;
      };

      it('contrastValue has correct template', () => {
        expect(messages.validation.issue.contrastValue).toBe('Contrast: {{value}}');
      });

      describe('invalidContrastWith', () => {
        it('returns TemplateResult with the token in a separate tag', () => {
          const container = renderMessage(
            messages.validation.issue.invalidContrastWith({ token: 'basis.color.primary' }),
          );
          expect(container.querySelector('span')?.textContent).toBe('basis.color.primary');
          expect(container.querySelector('a')).toBeNull();
        });

        it('renders plain text when token is empty', () => {
          const result = messages.validation.issue.invalidContrastWith({ token: '' });
          expect(result.strings.join('')).not.toContain('<strong>');
        });
      });

      describe('token links', () => {
        afterEach(() => {
          provideTokenUrlResolver(document.createElement('div'), () => undefined);
        });

        it('links the token when the token URL resolver has a page for it', () => {
          provideTokenUrlResolver(document.createElement('div'), (tokenPath) =>
            tokenPath === 'basis.color.primary' ? '/design-tokens/basis/color/primary' : undefined,
          );

          const container = renderMessage(
            messages.validation.issue.invalidContrastWith({ token: 'basis.color.primary' }),
          );

          const anchor = container.querySelector('a.nl-link');
          expect(anchor?.getAttribute('href')).toBe('/design-tokens/basis/color/primary');
          expect(anchor?.textContent).toBe('basis.color.primary');
          expect(container.querySelector('span')).not.toBeNull();
        });

        it('renders the token without a link when the resolver has no page for it', () => {
          provideTokenUrlResolver(document.createElement('div'), () => undefined);

          const container = renderMessage(
            messages.validation.issue.invalidContrastWith({ token: 'basis.color.primary' }),
          );

          expect(container.querySelector('a')).toBeNull();
          expect(container.querySelector('span')?.textContent).toBe('basis.color.primary');
        });
      });

      it('minimalNeeded returns TemplateResult with value', () => {
        const result = messages.validation.issue.minimalNeeded({ value: '4.5' });
        expect(result).toBeDefined();
        expect(result.strings).toBeDefined();
        expect(result.values.includes('4.5')).toBe(true);
      });
    });
  });
  describe('invalid token value', () => {
    const message = (locale: typeof en | typeof nl, issue: Record<string, unknown>) =>
      locale.validation.error[ERROR_CODES.INVALID_TOKEN_VALUE].message(
        new ValidationIssue({
          code: 'custom',
          ERROR_CODE: ERROR_CODES.INVALID_TOKEN_VALUE,
          message: '',
          path: ['basis', 'space', 'block', 'md', '$value'],
          ...issue,
        } as ThemeValidationIssue),
      );

    it('asks to add a unit, with a suggestion', () => {
      const issue = {
        allowedUnits: ['px', 'rem'],
        reason: INVALID_VALUE_REASONS.MISSING_UNIT,
        suggestion: '0px',
        tokenType: 'dimension',
      };
      expect(message(en, issue)).toBe('Add a unit: `px` or `rem`. For example `0px`.');
      expect(message(nl, issue)).toBe('Voeg een eenheid toe: `px` of `rem`. Bijvoorbeeld `0px`.');
    });

    it('names the unsupported unit', () => {
      const issue = {
        allowedUnits: ['px', 'rem'],
        reason: INVALID_VALUE_REASONS.UNSUPPORTED_UNIT,
        tokenType: 'dimension',
        unit: 'em',
      };
      expect(message(en, issue)).toBe('The unit `em` is not supported, use `px` or `rem`.');
    });

    it('describes the expected format for the token type', () => {
      const issue = { reason: INVALID_VALUE_REASONS.INVALID, tokenType: 'color' };
      expect(message(en, issue)).toBe('Use a color, for example `#1a1a1a` or `rgb(26 26 26)`.');
    });

    it('falls back to the token type for types without a description', () => {
      const issue = { reason: INVALID_VALUE_REASONS.INVALID, tokenType: 'cubicBezier' };
      expect(message(en, issue)).toBe('This is not a valid cubicBezier value.');
    });
  });
});
