import type {
  ScrapedColorToken,
  ScrapedDimensionToken,
  ScrapedFontFamilyToken,
  TokenExtensions,
} from '@nl-design-system-community/css-scraper';
import { describe, expect, it } from 'vitest';
import {
  deduplicateFontFamilies,
  isIrrelevantFontFamily,
  isSemiTransparentColor,
  isSmallFontSize,
} from './scraped-tokens';

const extensions = (id: string, usageCount = 1): TokenExtensions => ({
  'nl.nldesignsystem.theme-wizard.css-authored-as': id,
  'nl.nldesignsystem.theme-wizard.css-properties': [],
  'nl.nldesignsystem.theme-wizard.token-id': id,
  'nl.nldesignsystem.theme-wizard.usage-count': usageCount,
});

const color = (alpha?: number): ScrapedColorToken => ({
  $extensions: extensions('color'),
  $type: 'color',
  $value: { alpha, colorSpace: 'srgb', components: [0, 0, 1] },
});

const dimension = (value: number, unit: 'px' | 'rem'): ScrapedDimensionToken => ({
  $extensions: extensions('dimension'),
  $type: 'dimension',
  $value: { unit, value },
});

const fontFamily = (id: string, value: string[], usageCount = 1): ScrapedFontFamilyToken => ({
  $extensions: extensions(id, usageCount),
  $type: 'fontFamily',
  $value: value,
});

describe('isSemiTransparentColor', () => {
  it('returns true for a color with alpha below 1', () => {
    expect(isSemiTransparentColor(color(0.5))).toBe(true);
  });

  it('returns true for a fully transparent color', () => {
    expect(isSemiTransparentColor(color(0))).toBe(true);
  });

  it('returns false for an opaque color', () => {
    expect(isSemiTransparentColor(color(1))).toBe(false);
  });

  it('returns false for a color without alpha', () => {
    expect(isSemiTransparentColor(color())).toBe(false);
  });

  it('returns false for non-color tokens', () => {
    expect(isSemiTransparentColor(dimension(16, 'px'))).toBe(false);
    expect(isSemiTransparentColor(fontFamily('font', ['Arial']))).toBe(false);
  });
});

describe('isSmallFontSize', () => {
  it('returns true for a px dimension far below the minimum font-size', () => {
    expect(isSmallFontSize(dimension(4, 'px'))).toBe(true);
  });

  it('returns true for a rem dimension far below the minimum font-size', () => {
    expect(isSmallFontSize(dimension(0.25, 'rem'))).toBe(true);
  });

  it('returns false for a regular font-size', () => {
    expect(isSmallFontSize(dimension(16, 'px'))).toBe(false);
    expect(isSmallFontSize(dimension(1, 'rem'))).toBe(false);
  });

  it('returns false for non-dimension tokens', () => {
    expect(isSmallFontSize(color(1))).toBe(false);
    expect(isSmallFontSize(fontFamily('font', ['Arial']))).toBe(false);
  });
});

describe('deduplicateFontFamilies', () => {
  it('keeps font-families with different first names', () => {
    const arial = fontFamily('arial', ['Arial']);
    const georgia = fontFamily('georgia', ['Georgia']);
    expect(deduplicateFontFamilies([arial, georgia])).toEqual([arial, georgia]);
  });

  it('keeps the longest stack when first names match', () => {
    const short = fontFamily('short', ['Arial', 'sans-serif']);
    const long = fontFamily('long', ['Arial', 'Helvetica', 'sans-serif']);
    const merged = fontFamily('long', ['Arial', 'Helvetica', 'sans-serif'], 2);
    expect(deduplicateFontFamilies([short, long])).toEqual([merged]);
    expect(deduplicateFontFamilies([long, short])).toEqual([merged]);
  });

  it('keeps the first token when stacks have equal length', () => {
    const first = fontFamily('first', ['Arial', 'sans-serif']);
    const second = fontFamily('second', ['Arial', 'serif']);
    expect(deduplicateFontFamilies([first, second])).toEqual([fontFamily('first', ['Arial', 'sans-serif'], 2)]);
  });

  it('sums the usage count of merged tokens', () => {
    const tokens = [
      fontFamily('a', ['Arial'], 3),
      fontFamily('b', ['Arial', 'sans-serif'], 5),
      fontFamily('c', ['Arial', 'serif'], 2),
    ];
    expect(deduplicateFontFamilies(tokens)).toEqual([fontFamily('b', ['Arial', 'sans-serif'], 10)]);
  });

  it('does not mutate the input tokens', () => {
    const short = fontFamily('short', ['Arial']);
    const long = fontFamily('long', ['Arial', 'sans-serif']);
    deduplicateFontFamilies([short, long]);
    expect(short).toEqual(fontFamily('short', ['Arial']));
    expect(long).toEqual(fontFamily('long', ['Arial', 'sans-serif']));
  });

  it('keeps the position of the first occurrence when replacing', () => {
    const short = fontFamily('short', ['Arial']);
    const other = fontFamily('other', ['Georgia']);
    const long = fontFamily('long', ['Arial', 'sans-serif']);
    expect(deduplicateFontFamilies([short, other, long])).toEqual([
      fontFamily('long', ['Arial', 'sans-serif'], 2),
      other,
    ]);
  });

  it('leaves non-font-family tokens untouched', () => {
    const tokens = [color(1), dimension(16, 'px'), color(1)];
    expect(deduplicateFontFamilies(tokens)).toEqual(tokens);
  });

  it('returns an empty array for empty input', () => {
    expect(deduplicateFontFamilies([])).toEqual([]);
  });
});

describe('isIrrelevantFontFamily', () => {
  it('returns true for the `font: 0/0 a` artefact', () => {
    expect(isIrrelevantFontFamily(fontFamily('a', ['a']))).toBe(true);
    expect(isIrrelevantFontFamily(fontFamily('a', ['A']))).toBe(true);
  });

  it('returns true for Font Awesome', () => {
    expect(isIrrelevantFontFamily(fontFamily('fa', ['Font Awesome 6 Free']))).toBe(true);
    expect(isIrrelevantFontFamily(fontFamily('fa', ['FontAwesome']))).toBe(true);
  });

  it('returns true for icon fonts', () => {
    expect(isIrrelevantFontFamily(fontFamily('icons', ['icons']))).toBe(true);
    expect(isIrrelevantFontFamily(fontFamily('hl-icons', ['hl-icons']))).toBe(true);
    expect(isIrrelevantFontFamily(fontFamily('material', ['Material Icons']))).toBe(true);
    expect(isIrrelevantFontFamily(fontFamily('icomoon', ['IconFont']))).toBe(true);
  });

  it('returns false for regular font-families', () => {
    expect(isIrrelevantFontFamily(fontFamily('arial', ['Arial', 'sans-serif']))).toBe(false);
  });

  it('only checks the first font-family in the stack', () => {
    expect(isIrrelevantFontFamily(fontFamily('arial', ['Arial', 'FontAwesome']))).toBe(false);
  });

  it('returns false for an empty stack', () => {
    expect(isIrrelevantFontFamily(fontFamily('empty', []))).toBe(false);
  });

  it('returns false for non-font-family tokens', () => {
    expect(isIrrelevantFontFamily(color(1))).toBe(false);
    expect(isIrrelevantFontFamily(dimension(16, 'px'))).toBe(false);
  });
});
