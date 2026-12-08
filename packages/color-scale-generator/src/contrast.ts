import { contrastAPCA, contrastWCAG21, getLuminance } from 'colorjs.io/fn';
import type { OKLCH } from './oklch.js';
import 'colorjs.io/spaces'; // registers every space, so string colors can be parsed

/** WCAG relative luminance (0..1) from a hex string. */
export const relativeLuminance = (hex: string): number => getLuminance(hex);

/** WCAG relative luminance (0..1) of an OKLCH color, with no hex round-trip. */
export const relativeLuminanceOfOklch = ({ C, H, L }: OKLCH): number => {
  return getLuminance({ coords: [L, C, H], space: 'oklch' });
};

/** WCAG contrast ratio between two hex colors (1..21). Order-independent. */
export const contrastRatio = (a: string, b: string): number => contrastWCAG21(a, b);

/** WCAG 2.1 contrast ratio between two OKLCH colors (1..21). Order-independent. */
export const contrastRatioOfOklch = (a: OKLCH, b: OKLCH): number => {
  return contrastWCAG21({ coords: [a.L, a.C, a.H], space: 'oklch' }, { coords: [b.L, b.C, b.H], space: 'oklch' });
};

/** APCA Lc (signed, ~-108..106) of an OKLCH foreground on an OKLCH background. Order matters, unlike WCAG. */
export const apcaContrastOfOklch = (background: OKLCH, foreground: OKLCH): number => {
  return contrastAPCA(
    { coords: [background.L, background.C, background.H], space: 'oklch' },
    { coords: [foreground.L, foreground.C, foreground.H], space: 'oklch' },
  );
};

/** APCA Lc (signed, ~-108..106) between two hex colors. Order matters: (background, foreground). */
export const apcaContrast = (background: string, foreground: string): number => contrastAPCA(background, foreground);
