import * as z from 'zod';
import { TokenPath } from './tokens/base-token';
import { type ColorValue, stringifyColor } from './tokens/color-token';
import { MINIMUM_LINE_HEIGHT } from './validations';

export const ERROR_CODES = {
  FONT_SIZE_NO_REM: 'font_size_no_rem',
  FONT_SIZE_TOO_SMALL: 'font_size_too_small',
  INSUFFICIENT_CONTRAST: 'insufficient_contrast',
  INVALID_REF: 'invalid_ref',
  INVALID_TOKEN_SUBTYPE: 'invalid_token_subtype',
  INVALID_TOKEN_VALUE: 'invalid_token_value',
  LINE_HEIGHT_TOO_SMALL: 'line_height_too_small',
  UNEXPECTED_UNIT: 'unexpected_unit',
} as const;

export type ContrastIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.INSUFFICIENT_CONTRAST;
  actual: number;
  tokens: [string] | [string, string];
  path: TokenPath;
  code: 'too_small';
  message: string;
  minimum: number;
  origin: 'number';
};

export type InvalidRefIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.INVALID_REF;
  code: 'custom';
  message?: string;
};

export type LineHeightUnitIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.UNEXPECTED_UNIT;
  code: 'invalid_type';
  message: string;
  path: TokenPath;
};

export type MinimumLineHeightIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.LINE_HEIGHT_TOO_SMALL;
  code: 'too_small';
  message: string;
  path: TokenPath;
  minimum: number;
  expected: 'number';
  input: number;
  actual: number;
};

export const createMinLineHeightIssue = ({
  actual,
  path,
}: {
  path: TokenPath;
  actual: number;
}): MinimumLineHeightIssue => {
  return {
    actual,
    code: 'too_small',
    ERROR_CODE: ERROR_CODES.LINE_HEIGHT_TOO_SMALL,
    expected: 'number',
    input: actual,
    message: `Line height should be ${MINIMUM_LINE_HEIGHT} at minimum, received ${JSON.stringify(actual)}`,
    minimum: MINIMUM_LINE_HEIGHT,
    origin: 'number',
    path,
  };
};

export type MinFontSizeIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.FONT_SIZE_TOO_SMALL;
  code: 'custom';
  message: string;
  actual: string;
  path: TokenPath;
  minimum: string;
};

export type FontSizeRemUnitIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.FONT_SIZE_NO_REM;
  code: 'custom';
  message: string;
  actual: string;
  path: TokenPath;
};

export type InvalidTokenSubtypeIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.INVALID_TOKEN_SUBTYPE;
  code: 'custom';
  message: string;
  path: TokenPath;
  actual: unknown;
};

export const createInvalidTokenSubtypeIssue = ({
  actual,
  path,
  tokenType,
}: {
  actual: unknown;
  path: TokenPath;
  tokenType: string;
}): InvalidTokenSubtypeIssue => {
  return {
    actual,
    code: 'custom',
    ERROR_CODE: ERROR_CODES.INVALID_TOKEN_SUBTYPE,
    message: `Sub-type ${JSON.stringify(actual)} is not valid for a "${tokenType}" token`,
    path,
  };
};

/** Why a token's `$value` doesn't match its `$type` */
export const INVALID_VALUE_REASONS = {
  INVALID: 'invalid',
  MISSING_UNIT: 'missing_unit',
  UNSUPPORTED_UNIT: 'unsupported_unit',
} as const;
export type InvalidValueReason = (typeof INVALID_VALUE_REASONS)[keyof typeof INVALID_VALUE_REASONS];

export type InvalidTokenValueIssue = z.core.$ZodSuperRefineIssue & {
  ERROR_CODE: typeof ERROR_CODES.INVALID_TOKEN_VALUE;
  code: 'custom';
  message: string;
  path: TokenPath;
  actual: unknown;
  tokenType: string;
  reason: InvalidValueReason;
  /** Unit the value used, for `unsupported_unit` */
  unit?: string;
  /** Units allowed for this $type, for unit-based types like dimension and duration */
  allowedUnits?: string[];
  /** Corrected value, for `missing_unit` (e.g. `0` → `0px`) */
  suggestion?: string;
};

export type ThemeValidationIssue =
  | (z.core.$ZodIssue & {
      ERROR_CODE?: (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
    })
  | ContrastIssue
  | InvalidRefIssue
  | InvalidTokenSubtypeIssue
  | InvalidTokenValueIssue
  | LineHeightUnitIssue
  | MinFontSizeIssue;

export const createContrastIssue = ({
  actual,
  colors,
  minimum,
  path,
  tokens,
}: {
  actual: number;
  colors: [ColorValue, ColorValue];
  tokens: [string] | [string, string];
  path: TokenPath;
  minimum: number;
}): ContrastIssue => {
  // Floor so a near-miss like 4.496 never displays as the 4.5 minimum
  const actualRounded = Math.floor(actual * 100) / 100;
  const [tokenA, tokenB] = tokens;
  const [colorA, colorB] = colors.map(stringifyColor);
  const subject = tokenB
    ? `between "${tokenA}" (${colorA}) and "${tokenB}" (${colorB})`
    : `for "${tokenA}" (${colorA}) against ${colorB}`;
  return {
    actual,
    code: 'too_small',
    ERROR_CODE: ERROR_CODES.INSUFFICIENT_CONTRAST,
    message: `Insufficient contrast ${subject}: expected at least ${minimum}:1, received ${actualRounded}:1`,
    minimum,
    origin: 'number',
    path,
    tokens,
  };
};
