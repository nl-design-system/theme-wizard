import { EXTENSION_USAGE_COUNT, type ScrapedDesignToken } from '@nl-design-system-community/css-scraper';
import { dimensionToPx, getExtension, MIN_FONT_SIZE_PX } from '@nl-design-system-community/design-tokens-schema';
import { dset } from 'dset';

export const isSemiTransparentColor = (token: ScrapedDesignToken): boolean =>
  token.$type === 'color' && token.$value.alpha !== undefined && token.$value.alpha < 1;

// Font-sizes below MIN_FONT_SIZE_REQUIREMENT of the minimum font-size are obviously too small
const MIN_FONT_SIZE_REQUIREMENT = 0.875;
export const isSmallFontSize = (token: ScrapedDesignToken): boolean =>
  token.$type === 'dimension' && dimensionToPx(token.$value).value < MIN_FONT_SIZE_PX * MIN_FONT_SIZE_REQUIREMENT;

// Keeps the token with the longest stack when font-family tokens start with the same name
export const deduplicateFontFamilies = (tokens: ScrapedDesignToken[]): ScrapedDesignToken[] =>
  tokens.reduce<ScrapedDesignToken[]>((result, token) => {
    if (token.$type !== 'fontFamily') {
      result.push(token);
      return result;
    }
    const index = result.findIndex(
      (existing) => existing.$type === 'fontFamily' && existing.$value[0] === token.$value[0],
    );
    const existing = result[index];
    if (index === -1 || existing.$type !== 'fontFamily') {
      result.push(token);
      return result;
    }
    const merged = structuredClone(token.$value.length > existing.$value.length ? token : existing);
    const usageCount =
      (getExtension(existing, EXTENSION_USAGE_COUNT) ?? 0) + (getExtension(token, EXTENSION_USAGE_COUNT) ?? 0);
    dset(merged, ['$extensions', EXTENSION_USAGE_COUNT], usageCount);
    result[index] = merged;
    return result;
  }, []);

// Icon fonts are never useful as a theme font-family
const IGNORED_FONT_FAMILY_SUBSTRINGS = ['font awesome', 'fontawesome', 'icon'];

export const isIrrelevantFontFamily = (token: ScrapedDesignToken): boolean => {
  if (token.$type !== 'fontFamily') {
    return false;
  }
  const first = token.$value.at(0)?.toLowerCase();
  // Common artefact of `font: 0/0 a;`
  if (first === 'a') {
    return true;
  }
  return IGNORED_FONT_FAMILY_SUBSTRINGS.some((substring) => first?.includes(substring));
};
