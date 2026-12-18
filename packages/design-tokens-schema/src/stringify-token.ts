import { BaseDesignToken } from './tokens/base-token';
import { stringifyColor } from './tokens/color-token';
import { stringifyDimension } from './tokens/dimension-token';
import { stringifyDuration } from './tokens/duration-token';
import { ModernFontFamilyValueSchema, stringifyFontFamily } from './tokens/fontfamily-token';
import { stringifyNumber } from './tokens/number-token';
import { ModernShadowValueSchema, stringifyBoxShadow } from './tokens/shadow-token';
import { isRef, isValueObject } from './tokens/token-reference';
import { isColorToken } from './walker';

const isUnitValue = (value: unknown): value is { value: number; unit: string } =>
  isValueObject(value) && typeof value['value'] === 'number' && typeof value['unit'] === 'string';

export const stringifyToken = (token: BaseDesignToken): string => {
  if (isRef(token.$value)) {
    return token.$value;
  }

  if (isColorToken(token)) {
    return stringifyColor(token.$value);
  }

  // Any unit, so values DTCG doesn't allow (e.g. `1em`) still end up as valid CSS
  if (token.$type === 'dimension' && isUnitValue(token.$value)) {
    return stringifyDimension(token.$value);
  }

  if (token.$type === 'duration' && isUnitValue(token.$value)) {
    return stringifyDuration(token.$value);
  }

  if (token.$type === 'fontFamily') {
    const parsed = ModernFontFamilyValueSchema.safeParse(token.$value);
    if (parsed.success) {
      return stringifyFontFamily(parsed.data);
    }
  }

  if (token.$type === 'shadow') {
    const parsed = ModernShadowValueSchema.safeParse(token.$value);
    if (parsed.success) {
      return stringifyBoxShadow(parsed.data);
    }
  }

  if (token.$type === 'number' && Number.isFinite(token.$value)) {
    return stringifyNumber(Number(token.$value));
  }

  return JSON.stringify(token.$value);
};
