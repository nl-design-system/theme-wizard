import { type BaseDesignToken, EXTENSION_TOKEN_STAGED } from '@nl-design-system-community/design-tokens-schema';
import { beforeEach, describe, expect, it } from 'vitest';
import type { WizardStepForm } from '.';
import type Theme from '../../lib/Theme';
import type { StagedDesignToken } from '../../utils/types';
import '.';
import { t } from '../../i18n';

const tag = 'wizard-step-form';
const path = 'basis.text.font-family.default';

const createStagedToken = (token: BaseDesignToken) =>
  ({ ...token, $extensions: { [EXTENSION_TOKEN_STAGED]: true } }) as unknown as StagedDesignToken;

const mount = async (tokenAt: BaseDesignToken | undefined, scrapedTokens: StagedDesignToken[] = []) => {
  document.body.innerHTML = `<${tag} path="${path}"></${tag}>`;
  const el = document.querySelector(tag) as WizardStepForm;
  const theme = { at: (at: string) => (at === path ? tokenAt : undefined), tokens: {} };
  Object.assign(el, { scrapedTokens, theme: theme as unknown as Theme });
  await el.updateComplete;
  return el;
};

const fontFamilyToken: BaseDesignToken = { $type: 'fontFamily', $value: 'serif' };

describe(`<${tag}>`, () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('registers itself as a custom element', () => {
    expect(customElements.get(tag)).toBeTruthy();
  });

  it('renders an error when there is no token at the path', async () => {
    const el = await mount(undefined);
    expect(el.shadowRoot?.textContent).toContain(t('wizard.stepForm.errorNoToken', { path }));
  });

  it('renders a message when there are no recommendations', async () => {
    const el = await mount(fontFamilyToken);
    expect(el.shadowRoot?.querySelector('.nl-paragraph')?.textContent).toContain(
      t('wizard.stepForm.noRecommendations'),
    );
  });

  it('renders a radio option per suggested token', async () => {
    const el = await mount(fontFamilyToken, [
      createStagedToken({ $type: 'fontFamily', $value: 'Arial' }),
      createStagedToken({ $type: 'fontFamily', $value: 'Georgia' }),
    ]);
    expect(el.shadowRoot?.querySelectorAll('clippy-card-radio-option')).toHaveLength(2);
  });

  it('only shows the first name of a font-family stack', async () => {
    const el = await mount(fontFamilyToken, [
      createStagedToken({ $type: 'fontFamily', $value: ['Fira Sans', 'Helvetica', 'sans-serif'] }),
    ]);
    const option = el.shadowRoot?.querySelector('clippy-card-radio-option');
    const label = Array.from(option?.childNodes ?? [])
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join('')
      .trim();
    expect(label).toBe('Fira Sans');
  });
});
