import { describe, expect, it } from 'vitest';
import {
  dimensionToPx,
  MIN_FONT_SIZE_PX,
  MIN_FONT_SIZE_REM,
  MINIMUM_LINE_HEIGHT,
  PX_PER_REM,
  remToPx,
  validateFontSize,
  validateMinLineHeight,
} from './validations';

describe('remToPx', () => {
  it('multiplies rem by PX_PER_REM', () => {
    expect(remToPx(1)).toBe(PX_PER_REM);
    expect(remToPx(MIN_FONT_SIZE_REM)).toBe(MIN_FONT_SIZE_PX);
    expect(remToPx(0)).toBe(0);
  });
});

describe('dimensionToPx', () => {
  it('converts rem to px', () => {
    expect(dimensionToPx({ unit: 'rem', value: 1.5 })).toEqual({ unit: 'px', value: 1.5 * PX_PER_REM });
  });

  it('returns px values unchanged', () => {
    expect(dimensionToPx({ unit: 'px', value: 12 })).toEqual({ unit: 'px', value: 12 });
  });

  it('does not mutate the input', () => {
    const input = { unit: 'rem', value: 2 } as const;
    dimensionToPx(input);
    expect(input).toEqual({ unit: 'rem', value: 2 });
  });
});

describe('validateFontSize', () => {
  it('accepts px values at or above the minimum', () => {
    expect(validateFontSize({ unit: 'px', value: MIN_FONT_SIZE_PX })).toBe(true);
    expect(validateFontSize({ unit: 'px', value: MIN_FONT_SIZE_PX + 1 })).toBe(true);
  });

  it('rejects px values below the minimum', () => {
    expect(validateFontSize({ unit: 'px', value: MIN_FONT_SIZE_PX - 0.1 })).toBe(false);
  });

  it('accepts rem values at or above the minimum', () => {
    expect(validateFontSize({ unit: 'rem', value: MIN_FONT_SIZE_REM })).toBe(true);
    expect(validateFontSize({ unit: 'rem', value: MIN_FONT_SIZE_REM + 0.1 })).toBe(true);
  });

  it('rejects rem values below the minimum', () => {
    expect(validateFontSize({ unit: 'rem', value: MIN_FONT_SIZE_REM - 0.1 })).toBe(false);
  });
});

describe('validateMinLineHeight', () => {
  it('accepts line heights at or above the minimum', () => {
    expect(validateMinLineHeight(MINIMUM_LINE_HEIGHT)).toBe(true);
    expect(validateMinLineHeight(MINIMUM_LINE_HEIGHT + 0.1)).toBe(true);
  });

  it('rejects line heights below the minimum', () => {
    expect(validateMinLineHeight(MINIMUM_LINE_HEIGHT - 0.1)).toBe(false);
  });
});
