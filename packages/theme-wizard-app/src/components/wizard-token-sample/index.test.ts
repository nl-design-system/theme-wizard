import { EXTENSION_COLORSCALE_SEED, type TokenGroup } from '@nl-design-system-community/design-tokens-schema';
import { beforeEach, describe, expect, it } from 'vitest';
import type Theme from '../../lib/Theme';
import { getColorGroupSample, getSeedGroup, WizardTokenSample } from '.';

const colorToken = (hex: string) => ({ $type: 'color', $value: { hex } });

describe('getColorGroupSample', () => {
  it('prefers the colorscale seed color over any other fallback', () => {
    const seed = { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' };
    const group: TokenGroup = {
      $extensions: { [EXTENSION_COLORSCALE_SEED]: seed },
      $type: 'color',
      'bg-default': colorToken('#000000'),
      'color-default': colorToken('#ffffff'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1')).toEqual({
      $type: 'color',
      $value: seed,
    });
  });

  it('ignores a seed that is not a full color value and falls back instead', () => {
    const group: TokenGroup = {
      $extensions: { [EXTENSION_COLORSCALE_SEED]: { hex: '#ff0000' } },
      $type: 'color',
      'color-default': colorToken('#ffffff'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1')).toEqual(colorToken('#ffffff'));
  });

  it('falls back to bg-default when the path is an -inverse variant', () => {
    const group: TokenGroup = {
      $type: 'color',
      'bg-default': colorToken('#000000'),
      'color-default': colorToken('#ffffff'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1-inverse')).toEqual(colorToken('#000000'));
  });

  it('falls back to color-default when the path is not an -inverse variant', () => {
    const group: TokenGroup = {
      $type: 'color',
      'bg-default': colorToken('#000000'),
      'color-default': colorToken('#ffffff'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1')).toEqual(colorToken('#ffffff'));
  });

  it('returns undefined on an -inverse path when bg-default is missing', () => {
    const group: TokenGroup = {
      $type: 'color',
      'color-default': colorToken('#ffffff'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1-inverse')).toBeUndefined();
  });

  it('ignores bg-default on a non-inverse path', () => {
    const group: TokenGroup = {
      $type: 'color',
      'bg-default': colorToken('#000000'),
      'color-default': colorToken('#ffffff'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1')).not.toEqual(colorToken('#000000'));
  });

  it('passes bg-default through as-is on an -inverse path, even when it is not a valid color token', () => {
    const group: TokenGroup = {
      $type: 'color',
      'bg-default': { not: 'a color token' } as unknown as TokenGroup,
      'color-default': colorToken('#ffffff'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1-inverse')).toEqual({ not: 'a color token' });
  });

  it('returns undefined when no path-based fallback matches, even if the group has a single token', () => {
    // Mirrors a real-world group like `basis.form.control.placeholder`
    const group: TokenGroup = {
      $type: 'color',
      'placeholder-color': colorToken('#808080'),
    };

    expect(getColorGroupSample(group, 'basis.form.control.placeholder')).toBeUndefined();
  });

  it('returns undefined when there is no seed, no fallback, and multiple tokens in the group', () => {
    const group: TokenGroup = {
      $type: 'color',
      'token-a': colorToken('#111111'),
      'token-b': colorToken('#222222'),
    };

    expect(getColorGroupSample(group, 'basis.color.accent-1')).toBeUndefined();
  });

  it('returns undefined for an empty group', () => {
    const group: TokenGroup = { $type: 'color' };

    expect(getColorGroupSample(group, 'basis.color.accent-1')).toBeUndefined();
  });
});

const tag = 'wizard-token-sample';

describe('getSeedGroup', () => {
  const seed = { colorSpace: 'srgb', components: [1, 0, 0], hex: '#ff0000' };
  const refGroup = (target: string): TokenGroup => ({
    'bg-default': { $type: 'color', $value: `{${target}.bg-default}` },
    'color-default': { $type: 'color', $value: `{${target}.color-default}` },
  });
  const seeded: TokenGroup = {
    $extensions: { [EXTENSION_COLORSCALE_SEED]: seed },
    'color-default': colorToken('#ffffff'),
  };

  it('returns the group itself when it has a seed', () => {
    expect(getSeedGroup(seeded, () => undefined)).toBe(seeded);
  });

  it('follows a group made entirely of refs to another group', () => {
    const groups: Record<string, TokenGroup> = { 'basis.color.accent-1': seeded };
    expect(getSeedGroup(refGroup('basis.color.accent-1'), (path) => groups[path])).toBe(seeded);
  });

  it('follows a chain of ref groups', () => {
    const groups: Record<string, TokenGroup> = {
      'basis.color.accent-1': seeded,
      'basis.color.accent-2': refGroup('basis.color.accent-1'),
    };
    expect(getSeedGroup(refGroup('basis.color.accent-2'), (path) => groups[path])).toBe(seeded);
  });

  it('stops on circular refs', () => {
    const groups: Record<string, TokenGroup> = {
      'basis.color.accent-1': refGroup('basis.color.accent-2'),
      'basis.color.accent-2': refGroup('basis.color.accent-1'),
    };
    const result = getSeedGroup(groups['basis.color.accent-2'], (path) => groups[path]);
    expect(getColorGroupSample(refGroup('basis.color.accent-1'), 'basis.color.accent-2', result)).toEqual({
      $type: 'color',
      $value: '{basis.color.accent-1.color-default}',
    });
  });

  it('lets getColorGroupSample show the followed seed color', () => {
    const follower = refGroup('basis.color.accent-1');
    const seedGroup = getSeedGroup(follower, () => seeded);
    expect(getColorGroupSample(follower, 'basis.color.accent-2', seedGroup)).toEqual({ $type: 'color', $value: seed });
  });
});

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
