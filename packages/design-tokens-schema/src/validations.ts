import type { ModernDimensionValue } from './tokens/dimension-token';

/** @public */
export const PX_PER_REM = 16;

/** @public */
export const MIN_FONT_SIZE_PX = 14;

/** @public */
export const MIN_FONT_SIZE_REM = MIN_FONT_SIZE_PX / PX_PER_REM;

export const remToPx = (rem: number): number => {
  return rem * PX_PER_REM;
};

/** Convert a `rem` based dimension to `px` */
export const dimensionToPx = (value: ModernDimensionValue): ModernDimensionValue & { unit: 'px' } => {
  const pxValue = value.unit === 'rem' ? remToPx(value.value) : value.value;
  return {
    ...value,
    unit: 'px',
    value: pxValue,
  };
};

/**
 * @returns True if valid, false if invalid
 */
export const validateFontSize = ({ unit, value }: ModernDimensionValue): boolean => {
  const isTooSmall =
    (unit === 'px' && value < MIN_FONT_SIZE_PX) || (unit === 'rem' && remToPx(value) < MIN_FONT_SIZE_PX);
  return !isTooSmall;
};

export const MINIMUM_LINE_HEIGHT = 1.1;

/** @returns true if valid, false if invalid */
export const validateMinLineHeight = (lineHeight: number) => lineHeight >= MINIMUM_LINE_HEIGHT;

export const validateFontSizeUsesRemUnit = ({ unit }: ModernDimensionValue): boolean => {
  return unit === 'rem';
};
