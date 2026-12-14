import {
  generateScale,
  profileForName,
  TOKENS,
  type ColorScale,
  type TokenName,
  type ProfileName,
} from '@nl-design-system-community/color-scale-generator';
export const INVERSE_SUFFIX = '-inverse';

export interface ColorScaleParams {
  /** e.g. `basis.color.accent-1` */
  regularGroupPath: string;
  /** e.g. `basis.color.accent-1-inverse` */
  inverseGroupPath: string;
  profile: ProfileName;
  /** Anchor for generating the regular scale. */
  regularAnchor: TokenName | undefined;
  /** Anchor for generating the inverse scale. */
  inverseAnchor: TokenName | 'auto' | undefined;
}

/** Qualifies only when path's last segment is one of the 14 canonical slot names. */
export const getColorScaleParams = (path: string): ColorScaleParams | undefined => {
  const segments = path.split('.');
  const slot = segments.at(-1);
  const group = segments.at(-2);

  if (!slot || !group || !TOKENS.includes(slot as TokenName)) {
    return undefined;
  }

  const prefix = segments.slice(0, -2);
  const isInverse = group.endsWith(INVERSE_SUFFIX);
  const groupBase = isInverse ? group.slice(0, -INVERSE_SUFFIX.length) : group;
  const profile = profileForName(groupBase);

  // Anchor to the picked slot so the seed reproduces exactly there.
  // Exception: picking the inverse group's bg-default (a vivid fill) shouldn't force
  // that color onto regular's bg-default (a pale background) — leave regular
  // unanchored there instead. Neutral's template can't anchor at all.
  let regularAnchor: TokenName | undefined;
  if (profile !== 'neutral') {
    regularAnchor = isInverse && slot === 'bg-default' ? undefined : (slot as TokenName);
  }
  // Regular slots can be pinned white in the inverse mask, so let the generator pick
  let inverseAnchor: TokenName | 'auto' | undefined;
  if (profile !== 'neutral') {
    inverseAnchor = isInverse ? (slot as TokenName) : 'auto';
  }

  return {
    inverseAnchor,
    inverseGroupPath: [...prefix, `${groupBase}${INVERSE_SUFFIX}`].join('.'),
    profile,
    regularAnchor,
    regularGroupPath: [...prefix, groupBase].join('.'),
  };
};

/** Regular + inverse scales a color-scale slot path saves for `seed`, or `undefined` for other paths. */
export const generateScalesForPath = (
  path: string,
  seed: string,
): { params: ColorScaleParams; regular: ColorScale; inverse: ColorScale } | undefined => {
  const params = getColorScaleParams(path);
  if (!params) {
    return undefined;
  }
  const { inverseAnchor, profile, regularAnchor } = params;
  const regular = generateScale(seed, { anchor: regularAnchor, contrast: { enforce: true }, profile }).data;
  const inverse = generateScale(seed, {
    anchor: inverseAnchor,
    contrast: { enforce: true },
    inverse: true,
    profile,
  }).data;
  return { inverse, params, regular };
};
