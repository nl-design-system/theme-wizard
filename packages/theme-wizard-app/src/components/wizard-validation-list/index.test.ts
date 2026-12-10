import type { ClippyCardIssue } from '@nl-design-system-community/clippy-components/clippy-card-issue';
import {
  ERROR_CODES,
  type ThemeValidationIssue,
  type TokenGroup,
} from '@nl-design-system-community/design-tokens-schema';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '.';
import type { WizardValidationMessage } from '../wizard-validation-message';
import { WizardValidationList } from '.';
import i18n from '../../i18n';
import ValidationIssue, { groupValidationIssues, type ValidationIssueGroup } from '../../lib/ValidationIssue';

const tag = 'wizard-validation-list';

const normalizeWhitespace = (value: string): string => value.replace(/\s+/g, ' ').trim();

const makeIssue = (
  path: string,
  errorCode: (typeof ERROR_CODES)[keyof typeof ERROR_CODES],
  extra: Record<string, unknown> = {},
): ValidationIssue =>
  new ValidationIssue({
    code: 'custom',
    ERROR_CODE: errorCode,
    message: 'Something went wrong',
    path: path.split('.'),
    ...extra,
  } as ThemeValidationIssue);

const contrastIssue = (path: string, tokens: [string, string]): ValidationIssue =>
  makeIssue(path, ERROR_CODES.INSUFFICIENT_CONTRAST, { actual: 3.5, minimum: 4.5, tokens });

const makeGroups = (issues: ValidationIssue[], tokens: TokenGroup = {}): ValidationIssueGroup[] =>
  groupValidationIssues(issues, tokens);

const mount = async (groups: ValidationIssueGroup[]): Promise<WizardValidationList> => {
  const el = document.createElement(tag) as WizardValidationList;
  el.groups = groups;
  document.body.append(el);
  await el.updateComplete;
  return el;
};

const setGroups = (el: WizardValidationList, groups: ValidationIssueGroup[]) => {
  el.groups = groups;
};

// Only issue cards carry purpose="error"
const getCardLabels = (el: WizardValidationList): string[] =>
  [...(el.shadowRoot?.querySelectorAll<ClippyCardIssue>('clippy-card-issue[purpose="error"]') ?? [])].map((card) =>
    normalizeWhitespace(card.label ?? ''),
  );

const getMessages = (el: WizardValidationList): WizardValidationMessage[] =>
  [...(el.shadowRoot?.querySelectorAll('wizard-validation-message') ?? [])] as WizardValidationMessage[];

const getDetails = (el: WizardValidationList): HTMLDetailsElement | null =>
  el.shadowRoot?.querySelector('details') ?? null;

describe(`<${tag}>`, () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
    i18n.locale('nl');
  });

  it('registers itself as a custom element', () => {
    expect(customElements.get(tag)).toBeTruthy();
  });

  it('renders no issue cards when there are no groups', async () => {
    const el = await mount([]);
    expect(getCardLabels(el)).toHaveLength(0);
    expect(getMessages(el)).toHaveLength(0);
  });

  it('renders one issue card per error code with the translated label and group count', async () => {
    const el = await mount(
      makeGroups([
        makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT),
        makeIssue('basis.text.font-size.sm', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.5rem', minimum: '1rem' }),
      ]),
    );

    const cardTitles = getCardLabels(el);
    expect(cardTitles).toHaveLength(2);
    expect(cardTitles).toEqual(expect.arrayContaining(['Onverwachte eenheid (1)', 'Lettergrootte te klein (1)']));
  });

  it('renders a single validation message without details for a group with one issue', async () => {
    const el = await mount(makeGroups([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));

    const messages = getMessages(el);
    expect(messages).toHaveLength(1);
    expect(messages[0].issue?.path).toBe('basis.line-height.md');
    expect(getDetails(el)).toBeNull();

    await messages[0].updateComplete;
    expect(normalizeWhitespace(messages[0].shadowRoot?.textContent ?? '')).toContain('basis.line-height.md');
  });

  it('renders the representative issue and a details section for a group with multiple issues', async () => {
    const el = await mount(
      makeGroups([
        makeIssue('basis.text.font-size.sm', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.5rem', minimum: '1rem' }),
        makeIssue('basis.text.font-size.xs', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.4rem', minimum: '1rem' }),
      ]),
    );

    const details = getDetails(el);
    expect(details).not.toBeNull();
    // The representative is rendered above the details, so the summary counts only the rest
    expect(normalizeWhitespace(details?.querySelector('summary')?.textContent ?? '')).toBe('1 gerelateerde fout');

    const messages = getMessages(el);
    // 1 representative message + 1 message per remaining issue inside the details section
    expect(messages).toHaveLength(2);
    expect(messages[0].issue?.path).toBe('basis.text.font-size.sm');

    const detailsMessages = [
      ...(details?.querySelectorAll('wizard-validation-message') ?? []),
    ] as WizardValidationMessage[];
    expect(detailsMessages.map((message) => message.issue?.path)).toEqual(['basis.text.font-size.xs']);
  });

  it('collapses a failing contrast pair into a single group with one message', async () => {
    const color = 'basis.color.default.color-default';
    const background = 'basis.color.default.bg-default';
    const el = await mount(
      makeGroups([contrastIssue(color, [color, background]), contrastIssue(background, [background, color])]),
    );

    expect(getCardLabels(el)).toEqual(['Onvoldoende contrast (1)']);

    // The issue on the referred token is the opposite of the first issue and is removed,
    // so the group holds a single issue and renders without a details section
    expect(getDetails(el)).toBeNull();
    const messages = getMessages(el);
    expect(messages).toHaveLength(1);
    expect(messages[0].issue?.path).toBe(color);
  });

  it('counts multiple groups with the same error code in the card title', async () => {
    const el = await mount(
      makeGroups([
        contrastIssue('basis.color.a.color', ['basis.color.a.color', 'basis.color.a.bg']),
        contrastIssue('basis.color.a.bg', ['basis.color.a.bg', 'basis.color.a.color']),
        contrastIssue('basis.color.b.color', ['basis.color.b.color', 'basis.color.b.bg']),
        contrastIssue('basis.color.b.bg', ['basis.color.b.bg', 'basis.color.b.color']),
      ]),
    );

    expect(getCardLabels(el)).toEqual(['Onvoldoende contrast (2)']);
    // Each pair collapses to its first issue, so no group has a details section anymore
    expect(el.shadowRoot?.querySelectorAll('details')).toHaveLength(0);
    expect(getMessages(el)).toHaveLength(2);
  });

  describe('reactivity', () => {
    it('re-renders when the groups property changes', async () => {
      const el = await mount(makeGroups([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));
      expect(getCardLabels(el)).toEqual(['Onverwachte eenheid (1)']);
      expect(getMessages(el)).toHaveLength(1);

      setGroups(el, makeGroups([]));
      await el.updateComplete;

      expect(getCardLabels(el)).toHaveLength(0);
      expect(getMessages(el)).toHaveLength(0);
    });
  });

  describe('English locale', () => {
    beforeEach(() => {
      i18n.locale('en');
    });

    it('renders English card titles and the affected-token count', async () => {
      const el = await mount(
        makeGroups([
          makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT),
          makeIssue('basis.text.font-size.sm', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.5rem', minimum: '1rem' }),
          makeIssue('basis.text.font-size.xs', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.4rem', minimum: '1rem' }),
        ]),
      );

      const cardTitles = getCardLabels(el);
      expect(cardTitles).toHaveLength(2);
      expect(cardTitles).toEqual(expect.arrayContaining(['Unexpected unit. (1)', 'Font size too small (1)']));

      const summary = el.shadowRoot?.querySelector('details summary');
      expect(normalizeWhitespace(summary?.textContent ?? '')).toBe('1 related issue');
    });
  });
});
