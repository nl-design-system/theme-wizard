import {
  BaseDesignToken,
  COLOR_KEYS,
  EXTENSION_REFERENCE_COUNT,
  EXTENSION_REFERENCED_AT,
  EXTENSION_TOKEN_PATH,
  EXTENSION_TOKEN_SUBTYPE,
} from '@nl-design-system-community/design-tokens-schema';
import Color from 'colorjs.io';
import { describe, expect, it } from 'vitest';
import {
  compareTokenEntries,
  getSizeRank,
  getTokenColor,
  getTokenDimensionSpaceConcept,
  getTokenPath,
  getTokenReferenceCount,
  getTokenReferencedAt,
  stringifyTokenValue,
} from './index';

const tokenFullFixture: BaseDesignToken = {
  $extensions: {
    'nl.nldesignsystem.path': 'path.to.token',
    'nl.nldesignsystem.reference-count': 1,
    'nl.nldesignsystem.referenced-at': ['path.to.another.token'],
    'nl.nldesignsystem.token-subtype': 'border-color',
  },
  $type: 'color',
  $value: {
    alpha: 1,
    colorSpace: 'srgb',
    components: [0.9882352941176471, 0.9882352941176471, 0.9882352941176471],
  },
};

const tokenReferenceFixture: BaseDesignToken = {
  $extensions: {
    'nl.nldesignsystem.path': 'path.to.token',
    'nl.nldesignsystem.value-resolved-as': {
      alpha: 1,
      colorSpace: 'srgb',
      components: [0.3607843137254902, 0.5372549019607843, 0.7450980392156863],
    },
  },
  $type: 'color',
  $value: '{path.to.other.token}',
};

export const tokenSpacingFixture: BaseDesignToken = {
  $extensions: {
    'nl.nldesignsystem.path': 'path.to.token',
    'nl.nldesignsystem.token-subtype': 'space-inline',
  },
  $type: 'dimension',
  $value: '64px',
};

describe('stringifyTokenValue', () => {
  it('should return the value as a string', () => {
    const result = stringifyTokenValue(tokenFullFixture);
    expect(result).toBe('#fcfcfc');
  });

  it('should return the referenced value as a string', () => {
    const result = stringifyTokenValue(tokenReferenceFixture);
    expect(result).toBe('#5c89be');
  });
});

describe('getTokenPath', () => {
  it('should return token path from extension', () => {
    const result = getTokenPath(tokenFullFixture);
    expect(result).toBe('path.to.token');
  });

  it('should return empty string for token without path', () => {
    const result = getTokenPath({
      ...tokenFullFixture,
      $extensions: {
        ...tokenFullFixture.$extensions,
        [EXTENSION_TOKEN_PATH]: undefined,
      },
    });
    expect(result).toBe('');
  });
});

describe('getTokenReferencedAt', () => {
  it('should return an array of referenced-at paths', () => {
    const result = getTokenReferencedAt(tokenFullFixture);
    expect(result).toEqual(['path.to.another.token']);
  });

  it('should return empty array for token without referenced-at', () => {
    const result = getTokenReferencedAt({
      ...tokenFullFixture,
      $extensions: {
        ...tokenFullFixture.$extensions,
        [EXTENSION_REFERENCED_AT]: undefined,
      },
    });
    expect(result).toEqual([]);
  });
});

describe('getTokenReferenceCount', () => {
  it('should return reference count from extension', () => {
    const result = getTokenReferenceCount(tokenFullFixture);
    expect(result).toBe(1);
  });

  it('should return 0 for token without reference count', () => {
    const result = getTokenReferenceCount({
      ...tokenFullFixture,
      $extensions: {
        ...tokenFullFixture.$extensions,
        [EXTENSION_REFERENCE_COUNT]: undefined,
      },
    });
    expect(result).toBe(0);
  });
});

describe('getTokenColor', () => {
  it('should return a Color.js Color from extension', () => {
    const result = getTokenColor(tokenFullFixture);
    expect(result).toBeDefined();
    expect(result).toBeInstanceOf(Color);
  });

  it('should return undefined for token without color type', () => {
    const result = getTokenColor(tokenSpacingFixture);
    expect(result).toBeUndefined();
  });

  it('should return a referenced color', () => {
    const result = getTokenColor(tokenReferenceFixture);
    expect(result).toBeDefined();
    expect(result).toBeInstanceOf(Color);
  });
});

describe('getTokenDimensionSpaceConcept', () => {
  it('should return dimension space concept from extension', () => {
    const result = getTokenDimensionSpaceConcept(tokenSpacingFixture);
    expect(result).toBe('inline');
  });

  it('should return empty string for token without dimension space concept', () => {
    const result = getTokenDimensionSpaceConcept({
      ...tokenSpacingFixture,
      $extensions: {
        ...tokenSpacingFixture.$extensions,
        [EXTENSION_TOKEN_SUBTYPE]: undefined,
      },
    });
    expect(result).toBe('');
  });
});

describe('getSizeRank', () => {
  it('ranks base sizes around md', () => {
    expect(getSizeRank('xs')).toBe(-2);
    expect(getSizeRank('sm')).toBe(-1);
    expect(getSizeRank('md')).toBe(0);
    expect(getSizeRank('lg')).toBe(1);
    expect(getSizeRank('xl')).toBe(2);
  });

  it('ranks multiplied xs and xl beyond the base sizes', () => {
    expect(getSizeRank('3xs')).toBe(-4);
    expect(getSizeRank('2xs')).toBe(-3);
    expect(getSizeRank('2xl')).toBe(3);
    expect(getSizeRank('3xl')).toBe(4);
  });

  it('returns undefined for names that are not t-shirt sizes', () => {
    expect(getSizeRank('')).toBeUndefined();
    expect(getSizeRank('100')).toBeUndefined();
    expect(getSizeRank('XL')).toBeUndefined();
    expect(getSizeRank('xxl')).toBeUndefined();
    expect(getSizeRank('small')).toBeUndefined();
  });
});

describe('compareTokenEntries', () => {
  const token = { $type: 'color', $value: '#000000' };
  const states = { 'background-color': token, color: token };

  // Shuffled on purpose
  /* eslint-disable perfectionist/sort-objects */
  const button = {
    subtle: { hover: states, color: token },
    hover: states,
    disabled: states,
    color: token,
    'primary-action': { hover: states, color: token },
    icon: { size: token },
    'focus-visible': states,
    focus: states,
    active: states,
    'background-color': token,
  };
  /* eslint-enable perfectionist/sort-objects */

  it('sorts tokens, elements, user action states, component states, then appearances', () => {
    const names = Object.entries(button)
      .toSorted(compareTokenEntries)
      .map(([name]) => name);
    expect(names).toEqual([
      'background-color',
      'color',
      'active',
      'focus',
      'focus-visible',
      'hover',
      'disabled',
      'icon',
      'primary-action',
      'subtle',
    ]);
  });

  it('sorts component states after user action states and before appearances', () => {
    const entries: [string, unknown][] = [
      ['disabled', states],
      ['hover', states],
      ['subtle', states],
      ['color', token],
    ];
    const names = entries.toSorted(compareTokenEntries).map(([name]) => name);
    expect(names).toEqual(['color', 'hover', 'disabled', 'subtle']);
  });

  it('sorts component states alphabetically', () => {
    const names = ['visited', 'read-only', 'checked', 'selected', 'disabled']
      .map((name): [string, unknown] => [name, states])
      .toSorted(compareTokenEntries)
      .map(([name]) => name);
    expect(names).toEqual(['checked', 'disabled', 'read-only', 'selected', 'visited']);
  });

  it('sorts t-shirt sizes from small to large', () => {
    const token = { $type: 'dimension', $value: '1px' };
    const names = ['xl', 'sm', '2xs', 'md', '3xl', 'lg', 'xs']
      .map((name): [string, unknown] => [name, token])
      .toSorted(compareTokenEntries)
      .map(([name]) => name);
    expect(names).toEqual(['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '3xl']);
  });

  it('sorts numeric names numerically', () => {
    const names = ['900', '50', '500', '100']
      .map((name): [string, unknown] => [name, token])
      .toSorted(compareTokenEntries)
      .map(([name]) => name);
    expect(names).toEqual(['50', '100', '500', '900']);
  });

  it('sorts color scale steps in schema order', () => {
    const names = COLOR_KEYS.toReversed()
      .map((name): [string, unknown] => [name, token])
      .toSorted(compareTokenEntries)
      .map(([name]) => name);
    expect(names).toEqual([...COLOR_KEYS]);
  });
});
