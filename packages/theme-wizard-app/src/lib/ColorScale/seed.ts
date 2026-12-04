import {
  ColorValueSchema,
  EXTENSION_COLORSCALE_SEED,
  getExtension,
  isTokenGroup,
  type TokenGroup,
} from '@nl-design-system-community/design-tokens-schema';
import { INVERSE_SUFFIX } from './index';
import { getRefTargetGroup } from './siblings';

const FALLBACK_COLOR = 'color-default';
const INVERSE_FALLBACK_COLOR = 'bg-default';

// Picks a representative color token for a color token group: seed color, path-based fallback, or sole member
export function getColorGroupSample(value: TokenGroup, path: string, seedGroup: TokenGroup | undefined = value) {
  const isInverse = path.endsWith(INVERSE_SUFFIX);
  const seedColor = getExtension(seedGroup, EXTENSION_COLORSCALE_SEED);
  const parsedSeed = ColorValueSchema.safeParse(seedColor);
  if (parsedSeed.success) {
    return {
      $type: 'color',
      $value: parsedSeed.data,
    };
  } else {
    const fallBackToken = isInverse ? value?.[INVERSE_FALLBACK_COLOR] : value?.[FALLBACK_COLOR];
    return fallBackToken;
  }
}

// Follows groups made entirely of refs to another group (accent-2 → accent-1) until one has a seed color
export function getSeedGroup(group: TokenGroup, lookup: (path: string) => unknown): TokenGroup | undefined {
  const visited = new Set<string>();
  let current: TokenGroup | undefined = group;

  while (current) {
    const hasSeed = getExtension(current, EXTENSION_COLORSCALE_SEED) !== undefined;
    // Seed found, so we're done
    if (hasSeed) {
      return current;
    }

    const target = getRefTargetGroup(current);
    // Already visited; avoid infinite cycle
    if (!target || visited.has(target)) {
      return current;
    }

    // Move on, try to find seed at an other place
    visited.add(target);
    const next = lookup(target);
    current = isTokenGroup(next) ? next : undefined;
  }

  return undefined;
}
