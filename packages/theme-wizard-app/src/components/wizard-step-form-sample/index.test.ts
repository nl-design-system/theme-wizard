import '.';
import { type BaseDesignToken, stringifyColor, stringifyToken } from '@nl-design-system-community/design-tokens-schema';
import { beforeEach, describe, expect, it } from 'vitest';
import type { WizardStepFormSample } from '.';
import { generateScalesForPath } from '../../lib/ColorScale';

const tag = 'wizard-step-form-sample';

const colorToken: BaseDesignToken = {
  $type: 'color',
  $value: { alpha: 1, colorSpace: 'srgb', components: [0.8, 0.1, 0.1] },
};

const fontFamilyToken: BaseDesignToken = {
  $type: 'fontFamily',
  $value: 'sans-serif',
};

const mount = async (token: BaseDesignToken | undefined, path: string) => {
  document.body.innerHTML = `<${tag} path="${path}"></${tag}>`;
  const el = document.querySelector(tag) as WizardStepFormSample;
  if (token) {
    el.token = token;
  }
  await el.updateComplete;
  return el;
};

describe(`<${tag}>`, () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('registers itself as a custom element', () => {
    expect(customElements.get(tag)).toBeTruthy();
  });

  it('renders nothing without a token', async () => {
    const el = await mount(undefined, 'basis.color.default.color-document');
    expect(el.shadowRoot?.textContent?.trim()).toBe('');
  });

  it('renders a heading preview for heading paths', async () => {
    const el = await mount(colorToken, 'basis.heading.color');
    expect(el.shadowRoot?.querySelector('clippy-heading')).toBeTruthy();
  });

  it('renders a heading preview for heading paths with a fontFamily token', async () => {
    const el = await mount(fontFamilyToken, 'basis.heading.fontFamily');
    expect(el.shadowRoot?.querySelector('clippy-heading')).toBeTruthy();
  });

  it('renders a button preview from the saved inverse scale', async () => {
    const path = 'basis.color.action-1-inverse.bg-default';
    const el = await mount(colorToken, path);
    const { inverse } = generateScalesForPath(path, stringifyToken(colorToken))!;
    const button = el.shadowRoot?.querySelector<HTMLElement>('clippy-button');
    expect(button?.style.getPropertyValue('--nl-button-primary-background-color')).toBe(
      stringifyColor(inverse['bg-default']),
    );
  });

  it('does not render a button preview for a non-color token on an action-1-inverse path', async () => {
    const el = await mount(fontFamilyToken, 'basis.color.action-1-inverse.bg-default');
    expect(el.shadowRoot?.querySelector('clippy-button')).toBeFalsy();
  });

  it('renders a link preview from the saved regular scale', async () => {
    const path = 'basis.color.action-2.color-default';
    const el = await mount(colorToken, path);
    const { regular } = generateScalesForPath(path, stringifyToken(colorToken))!;
    const link = el.shadowRoot?.querySelector<HTMLElement>('a.nl-link');
    expect(link?.style.getPropertyValue('--nl-link-color')).toBe(stringifyColor(regular['color-default']));
  });

  it.each([
    ['negative-inverse', 'utrecht-alert--error'],
    ['warning-inverse', 'utrecht-alert--warning'],
    ['positive-inverse', 'utrecht-alert--ok'],
    ['info-inverse', 'utrecht-alert--info'],
  ])('renders a %s alert preview for its matching path segment', async (segment, modifierClass) => {
    const el = await mount(colorToken, `basis.color.${segment}.bg-default`);
    const alert = el.shadowRoot?.querySelector<HTMLElement>('.utrecht-alert');
    expect(alert?.classList.contains(modifierClass)).toBe(true);

    // Make sure the rendered preview color matches the color scale
    const { regular } = generateScalesForPath(`basis.color.${segment}.bg-default`, stringifyToken(colorToken))!;
    expect(alert?.style.getPropertyValue('--utrecht-alert-icon-color')).toBe(stringifyColor(regular['color-default']));
  });

  it('falls back to a color swatch sample for color paths outside a color scale', async () => {
    const el = await mount(colorToken, 'basis.text.color');
    const sample = el.shadowRoot?.querySelector('clippy-token-sample-text');
    expect(sample?.getAttribute('color')).toBe(stringifyToken(colorToken));
  });

  it('previews the saved color-scale value instead of the raw candidate', async () => {
    const lightGrey: BaseDesignToken = {
      $type: 'color',
      $value: { alpha: 1, colorSpace: 'srgb', components: [0.87, 0.87, 0.87] },
    };
    const path = 'basis.color.default.color-document';
    const el = await mount(lightGrey, path);
    const { regular } = generateScalesForPath(path, stringifyToken(lightGrey))!;
    const sample = el.shadowRoot?.querySelector('clippy-token-sample-text');
    expect(sample?.getAttribute('color')).toBe(stringifyColor(regular['color-document']));
    expect(sample?.getAttribute('color')).not.toBe(stringifyToken(lightGrey));
    const wrapper = el.shadowRoot?.querySelector<HTMLElement>('.wizard-step-form-sample__scale-sample');
    expect(wrapper?.style.backgroundColor).toBeTruthy();
  });

  it('falls back to a font sample for unmatched fontFamily paths', async () => {
    const el = await mount(fontFamilyToken, 'basis.text.font-family-default');
    const sample = el.shadowRoot?.querySelector('clippy-token-sample-text');
    expect(sample?.getAttribute('font-family')).toBe('sans-serif');
  });
});
