import { EXTENSION_COLORSCALE_SEED } from '@nl-design-system-community/design-tokens-schema';
import { beforeEach, describe, expect, it } from 'vitest';
import type { WizardTokenSample } from '.';
import type Theme from '../../lib/Theme';
import '.';

const colorToken = (hex: string) => ({ $type: 'color', $value: { hex } });

const tag = 'wizard-token-sample';

const mount = async (path: string, theme: Partial<Theme>): Promise<WizardTokenSample> => {
  document.body.innerHTML = `<${tag}></${tag}>`;
  const el = document.querySelector<WizardTokenSample>(tag)!;
  el.path = path;
  (el as unknown as { theme: Theme }).theme = theme as Theme;
  await el.updateComplete;
  return el;
};

const getSampledToken = (el: WizardTokenSample) => el.shadowRoot?.querySelector('clippy-token-sample')?.token;

describe(`<${tag}>`, () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('passes a plain token through as-is', async () => {
    const token = colorToken('#123456');
    const el = await mount('basis.color.accent-1.color-default', {
      at: () => token,
    });

    expect(getSampledToken(el)).toEqual(token);
  });

  it('resolves the seed color for a color token group', async () => {
    const seed = { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' };
    const group = {
      $extensions: { [EXTENSION_COLORSCALE_SEED]: seed },
      $type: 'color',
    };
    const el = await mount('basis.color.accent-1', {
      at: () => group as never,
    });

    expect(getSampledToken(el)).toEqual({ $type: 'color', $value: seed });
  });

  it('resolves the inverse fallback for a color token group on an -inverse path', async () => {
    const group = {
      $type: 'color',
      'bg-default': colorToken('#000000'),
    };
    const el = await mount('basis.color.accent-1-inverse', {
      at: () => group as never,
    });

    expect(getSampledToken(el)).toEqual(colorToken('#000000'));
  });

  it('returns no sample for a non-color token group', async () => {
    const group = {
      $type: 'dimension',
      'some-dimension': { $type: 'dimension', $value: { unit: 'px', value: 4 } },
    };
    const el = await mount('basis.spacing', {
      at: () => group as never,
    });

    expect(getSampledToken(el)).toBeUndefined();
  });

  it('returns no sample when the path resolves to nothing', async () => {
    const el = await mount('does.not.exist', {
      at: () => undefined as never,
    });

    expect(getSampledToken(el)).toBeUndefined();
  });
});
