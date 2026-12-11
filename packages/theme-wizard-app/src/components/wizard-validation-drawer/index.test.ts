import type { ClippyButton } from '@nl-design-system-community/clippy-components/clippy-button';
import type { ClippyCardIssue } from '@nl-design-system-community/clippy-components/clippy-card-issue';
import type { ClippyDrawer } from '@nl-design-system-community/clippy-components/clippy-drawer';
import {
  ERROR_CODES,
  type ThemeValidationIssue,
  type TokenGroup,
} from '@nl-design-system-community/design-tokens-schema';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '.';
import type Theme from '../../lib/Theme';
import type { WizardValidationList } from '../wizard-validation-list';
import { WizardValidationDrawer } from '.';
import i18n from '../../i18n';
import ValidationIssue, { groupValidationIssues } from '../../lib/ValidationIssue';

const tag = 'wizard-validation-drawer';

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

const makeTheme = (issues: ValidationIssue[], tokens: TokenGroup = {}): Partial<Theme> => ({
  errorCount: issues.length,
  groupedIssues: groupValidationIssues(issues, tokens),
  modified: true,
});

const mount = async (theme: Partial<Theme>): Promise<WizardValidationDrawer> => {
  const el = document.createElement(tag) as WizardValidationDrawer;
  (el as unknown as { theme: Theme }).theme = theme as Theme;
  document.body.append(el);
  await el.updateComplete;
  return el;
};

const setTheme = (el: WizardValidationDrawer, theme: Partial<Theme>) => {
  (el as unknown as { theme: Theme }).theme = theme as Theme;
};

const getToggle = (el: WizardValidationDrawer): ClippyButton => {
  const toggle = el.shadowRoot?.querySelector<ClippyButton>('clippy-button');
  if (!toggle) throw new Error('toggle button not found');
  return toggle;
};

const getDrawer = (el: WizardValidationDrawer): ClippyDrawer => {
  const drawer = el.shadowRoot?.querySelector<ClippyDrawer>('clippy-drawer');
  if (!drawer) throw new Error('clippy-drawer not found');
  return drawer;
};

const getDialog = (el: WizardValidationDrawer): HTMLDialogElement => {
  const dialog = getDrawer(el).shadowRoot?.querySelector('dialog');
  if (!dialog) throw new Error('dialog not found');
  return dialog;
};

const getToggleText = (el: WizardValidationDrawer): string => normalizeWhitespace(getToggle(el).textContent ?? '');

const getDrawerTitle = (el: WizardValidationDrawer): string =>
  normalizeWhitespace(getDrawer(el).shadowRoot?.querySelector('clippy-heading')?.textContent ?? '');

const getNoIssuesParagraph = (el: WizardValidationDrawer): HTMLParagraphElement | null =>
  getDrawer(el).querySelector('p.nl-paragraph');

const getList = (el: WizardValidationDrawer): WizardValidationList | null =>
  el.shadowRoot?.querySelector<WizardValidationList>('wizard-validation-list') ?? null;

const getNumberBadge = (el: WizardValidationDrawer): HTMLElement | null =>
  getToggle(el).querySelector<HTMLElement>('.nl-number-badge');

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

  describe('toggle button', () => {
    it('renders the translated toggle label without a count when there are no issues', async () => {
      const el = await mount(makeTheme([]));
      expect(getToggleText(el)).toBe('Toon toegankelijkheidsmeldingen');
    });

    it('includes the number of issue groups in the toggle label', async () => {
      const el = await mount(
        makeTheme([
          makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT),
          makeIssue('basis.text.font-size.sm', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.5rem', minimum: '1rem' }),
          makeIssue('basis.text.font-size.xs', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.4rem', minimum: '1rem' }),
        ]),
      );

      // Two groups: one unexpected_unit group and one font_size_too_small group with both issues merged
      expect(getToggleText(el)).toBe('Toon toegankelijkheidsmeldingen (2)');
    });

    it('does not show the number badge when there are no errors', async () => {
      const el = await mount(makeTheme([]));
      expect(getNumberBadge(el)).toBeNull();
    });

    it('shows the number badge with the group count when there are errors', async () => {
      const el = await mount(
        makeTheme([
          makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT),
          makeIssue('basis.text.font-size.sm', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.5rem', minimum: '1rem' }),
        ]),
      );
      const badge = getNumberBadge(el);
      expect(badge).not.toBeNull();
      expect(badge?.textContent?.replace(/[()]/g, '').trim()).toBe('2');
    });

    it('is not expanded initially', async () => {
      const el = await mount(makeTheme([]));
      expect(getToggle(el).expanded).toBe(false);
    });
  });

  describe('drawer content', () => {
    it('renders the drawer title', async () => {
      const el = await mount(makeTheme([]));
      expect(getDrawerTitle(el)).toBe('Fouten, waarschuwingen of tips');
    });

    it('shows the no-issues message and no validation list when the theme has no errors', async () => {
      const el = await mount(makeTheme([]));

      const emptyCard = getDrawer(el).querySelector<ClippyCardIssue>('clippy-card-issue');
      expect(normalizeWhitespace(emptyCard?.label ?? '')).toBe('Goed bezig!');
      expect(normalizeWhitespace(getNoIssuesParagraph(el)?.textContent ?? '')).toBe('Je thema ziet er goed uit.');
      expect(getList(el)).toBeNull();
    });

    it('hides the no-issues message and shows the validation list when the theme has errors', async () => {
      const el = await mount(makeTheme([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));
      expect(getNoIssuesParagraph(el)).toBeNull();
      expect(getList(el)).not.toBeNull();
    });
  });

  describe('open and close behavior', () => {
    it('opens the drawer and expands the toggle when the toggle is clicked', async () => {
      const el = await mount(makeTheme([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));
      expect(getDialog(el).open).toBe(false);
      expect(getToggle(el).expanded).toBe(false);

      getToggle(el).click();
      await el.updateComplete;

      expect(getDialog(el).open).toBe(true);
      expect(getToggle(el).expanded).toBe(true);
    });

    it('collapses the toggle when the drawer emits a close event', async () => {
      const el = await mount(makeTheme([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));
      getToggle(el).click();
      await el.updateComplete;
      expect(getToggle(el).expanded).toBe(true);

      getDrawer(el).dispatchEvent(new Event('close'));
      await el.updateComplete;

      expect(getToggle(el).expanded).toBe(false);
    });

    it('resets the toggle when the drawer dialog is closed', async () => {
      const el = await mount(makeTheme([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));
      getToggle(el).click();
      await el.updateComplete;

      // The native dialog fires its close event as a task, which clippy-drawer re-dispatches
      const closed = new Promise<Event>((resolve) => getDrawer(el).addEventListener('close', resolve, { once: true }));
      getDrawer(el).close();
      await closed;
      await el.updateComplete;

      expect(getDialog(el).open).toBe(false);
      expect(getToggle(el).expanded).toBe(false);
    });
  });

  describe('reactivity', () => {
    it('switches from the empty state to the validation list when the theme gains errors', async () => {
      const el = await mount(makeTheme([]));
      expect(getNoIssuesParagraph(el)).not.toBeNull();
      expect(getList(el)).toBeNull();
      expect(getToggleText(el)).toBe('Toon toegankelijkheidsmeldingen');
      expect(getNumberBadge(el)).toBeNull();

      setTheme(el, makeTheme([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));
      await el.updateComplete;

      expect(getNoIssuesParagraph(el)).toBeNull();
      expect(getList(el)).not.toBeNull();
      expect(getToggleText(el)).toBe('Toon toegankelijkheidsmeldingen (1)');
      expect(getNumberBadge(el)).not.toBeNull();
    });

    it('switches back to the no-issues state when the errors are resolved', async () => {
      const el = await mount(makeTheme([makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT)]));
      expect(getNoIssuesParagraph(el)).toBeNull();
      expect(getList(el)).not.toBeNull();

      setTheme(el, makeTheme([]));
      await el.updateComplete;

      const emptyCard = getDrawer(el).querySelector<ClippyCardIssue>('clippy-card-issue');
      expect(normalizeWhitespace(emptyCard?.label ?? '')).toBe('Goed bezig!');
      expect(normalizeWhitespace(getNoIssuesParagraph(el)?.textContent ?? '')).toBe('Je thema ziet er goed uit.');
      expect(getList(el)).toBeNull();
      expect(getToggleText(el)).toBe('Toon toegankelijkheidsmeldingen');
      expect(getNumberBadge(el)).toBeNull();
    });
  });

  describe('English locale', () => {
    beforeEach(() => {
      i18n.locale('en');
    });

    it('renders the English toggle label without a count when there are no issues', async () => {
      const el = await mount(makeTheme([]));
      expect(getToggleText(el)).toBe('Show accessibility notifications');
      const emptyCard = getDrawer(el).querySelector<ClippyCardIssue>('clippy-card-issue');
      expect(normalizeWhitespace(emptyCard?.label ?? '')).toBe('Well done!');
      expect(normalizeWhitespace(getNoIssuesParagraph(el)?.textContent ?? '')).toBe('Your theme looks good.');
    });

    it('renders the English drawer title and toggle count', async () => {
      const el = await mount(
        makeTheme([
          makeIssue('basis.line-height.md', ERROR_CODES.UNEXPECTED_UNIT),
          makeIssue('basis.text.font-size.sm', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.5rem', minimum: '1rem' }),
          makeIssue('basis.text.font-size.xs', ERROR_CODES.FONT_SIZE_TOO_SMALL, { actual: '0.4rem', minimum: '1rem' }),
        ]),
      );

      expect(getToggleText(el)).toBe('Show accessibility notifications (2)');
      expect(getDrawerTitle(el)).toBe('Errors, warnings or tips');
      expect(getList(el)).not.toBeNull();
    });
  });
});
