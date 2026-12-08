import type { ScrapedDesignToken } from '@nl-design-system-community/css-scraper';
import { dimensionToPx, MIN_FONT_SIZE_PX } from '@nl-design-system-community/design-tokens-schema';

export const isSemiTransparentColor = (token: ScrapedDesignToken): boolean =>
  token.$type === 'color' && token.$value.alpha !== undefined && token.$value.alpha < 1;

// Font-sizes below 75% of the minimum font-size are obviously too small
export const isSmallFontSize = (token: ScrapedDesignToken): boolean =>
  token.$type === 'dimension' && dimensionToPx(token.$value).value < MIN_FONT_SIZE_PX * 0.75;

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
    if (index === -1) {
      result.push(token);
    } else if (existing.$type === 'fontFamily' && token.$value.length > existing.$value.length) {
      result[index] = token;
    }
    return result;
  }, []);

export const isIrrelevantFontFamily = (token: ScrapedDesignToken): boolean => {
  if (token.$type !== 'fontFamily') {
    return false;
  }
  const first = token.$value.at(0)?.toLowerCase();
  // Common artefact of `font: 0/0 a;`
  if (first === 'a') {
    return true;
  }
  // Avoid suggesting Font Awesome
  return Boolean(first?.includes('font awesome') || first?.includes('fontawesome'));
};
