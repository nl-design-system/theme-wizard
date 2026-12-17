import buttonTokens from '@nl-design-system-candidate/button-tokens';
import codeBlockTokens from '@nl-design-system-candidate/code-block-tokens';
import codeTokens from '@nl-design-system-candidate/code-tokens';
import colorSampleTokens from '@nl-design-system-candidate/color-sample-tokens';
import dataBadgeTokens from '@nl-design-system-candidate/data-badge-tokens';
import headingTokens from '@nl-design-system-candidate/heading-tokens';
import linkTokens from '@nl-design-system-candidate/link-tokens';
import markTokens from '@nl-design-system-candidate/mark-tokens';
import numberBadgeTokens from '@nl-design-system-candidate/number-badge-tokens';
import paragraphTokens from '@nl-design-system-candidate/paragraph-tokens';
import skipLinkTokens from '@nl-design-system-candidate/skip-link-tokens';
import dlv from 'dlv';
import { merge } from 'es-toolkit/object';
import * as z from 'zod';
import {
  type ForegroundColorKey,
  type BorderColorKey,
  CONTRAST,
  SKIP_CONTRAST_EXTENSION,
  BrandsSchema,
  BasisTokensSchema,
  isForegroundColor,
  isBorderColor,
  COLOR_KEYS,
} from './basis-tokens';
import { getExtension, setExtension } from './extensions';
import { LINT_RULES, isLintRuleIgnored } from './lint-rules';
import { removeNonTokenProperties } from './remove-non-token-properties';
import { validateRefs, resolveRefs, EXTENSION_RESOLVED_FROM, EXTENSION_RESOLVED_AS } from './resolve-refs';
import {
  EXTENSION_TOKEN_SUBTYPE,
  addTokenSubTypeExtensions,
  getTokenSubtype,
  hasInvalidSubtype,
} from './token-subtype';
import { ColorValue, compareContrast, type ColorToken } from './tokens/color-token';
import { TokenReference, createReference, extractRef, isRef, isValueObject } from './tokens/token-reference';
import { upgradeLegacyTokens } from './upgrade-legacy-tokens';
import { validateTokenValues } from './validate-token-values';
import {
  ERROR_CODES,
  FontSizeRemUnitIssue,
  type InvalidRefIssue,
  LineHeightUnitIssue,
  MinFontSizeIssue,
  createContrastIssue,
  createInvalidTokenSubtypeIssue,
  createMinLineHeightIssue,
} from './validation-issue';
import {
  validateFontSize,
  MIN_FONT_SIZE_PX,
  MIN_FONT_SIZE_REM,
  validateMinLineHeight,
  remToPx,
  validateFontSizeUsesRemUnit,
} from './validations';
import { isColorToken, walkColors, walkDimensions, walkLineHeights, walkObject, walkTokens, SKIP } from './walker';

export const EXTENSION_CONTRAST_WITH = 'nl.nldesignsystem.contrast-with';
export const EXTENSION_COLOR_SCALE_POSITION = 'nl.nldesignsystem.color-scale-position';

declare module './extensions' {
  interface ExtensionTypeMap {
    [EXTENSION_CONTRAST_WITH]: ContrastExtension[];
    [EXTENSION_COLOR_SCALE_POSITION]: number;
  }
}

export const MIN_CONTRAST_DISABLED = 3;
export const MIN_CONTRAST_FUNCTIONAL = 4.5;

/**
 * Strip the top-level 'layer' of properties and merge their children into the top-level
 */
export const excludeParentKeys = (tokens: Record<string, unknown>) => {
  return Object.entries(tokens).reduce(
    (result, [property, value]) => {
      if (property.startsWith('$')) {
        return result;
      }
      return merge(result, value as Record<PropertyKey, unknown>);
    },
    {} as Record<string, unknown>,
  );
};

export const resolveConfigRefs = (rootConfig: Theme) => {
  resolveRefs(rootConfig, rootConfig);
  return rootConfig;
};

export const addComponentFontSizeLineHeightPairs = (initialMap: Map<string, string>) => {
  const result = new Map(initialMap);
  const componentsTokens = [
    buttonTokens,
    codeBlockTokens,
    codeTokens,
    colorSampleTokens,
    dataBadgeTokens,
    headingTokens,
    linkTokens,
    markTokens,
    numberBadgeTokens,
    paragraphTokens,
    skipLinkTokens,
  ];
  for (const componentTokens of componentsTokens) {
    walkObject(
      componentTokens,
      (obj) => isValueObject(obj),
      (obj, path) => {
        if (Object.hasOwn(obj, 'line-height') && Object.hasOwn(obj, 'font-size')) {
          const tokenPath = path.join('.');
          result.set(`${tokenPath}.font-size`, `${tokenPath}.line-height`);
        }
      },
    );
  }
  return result;
};

const ALL_LINE_HEIGHT_FONT_SIZE_PAIRS = addComponentFontSizeLineHeightPairs(
  new Map([
    ['basis.text.font-size.sm', 'basis.text.line-height.sm'],
    ['basis.text.font-size.md', 'basis.text.line-height.md'],
    ['basis.text.font-size.lg', 'basis.text.line-height.lg'],
    ['basis.text.font-size.xl', 'basis.text.line-height.xl'],
    ['basis.text.font-size.2xl', 'basis.text.line-height.2xl'],
    ['basis.text.font-size.3xl', 'basis.text.line-height.3xl'],
    ['basis.text.font-size.4xl', 'basis.text.line-height.4xl'],
  ]),
);

const COLOR_KEY_POSITION = new Map<string, number>(COLOR_KEYS.map((key, i) => [key, i + 1]));

export const addBasisColorScalePositionExtensions = (rootConfig: Record<string, unknown>) => {
  walkColors(rootConfig, (color, path) => {
    const lastPath = path.at(-1)!;

    const position = COLOR_KEY_POSITION.get(lastPath);
    if (position === undefined) return undefined;

    setExtension(color, EXTENSION_COLOR_SCALE_POSITION, position);
    return SKIP;
  });
  return rootConfig;
};

export type ContrastExtension = {
  color: ColorToken & {
    $extensions: {
      [EXTENSION_RESOLVED_FROM]: TokenReference;
    };
  };
  expectedRatio: number;
};

/**
 * Remove previously computed contrast extensions (identified by EXTENSION_RESOLVED_FROM on the
 * embedded color) so that re-running the adder functions is idempotent. User-provided contrast
 * extensions (no EXTENSION_RESOLVED_FROM) are left intact.
 */
const clearComputedContrastExtensions = (token: ColorToken) => {
  const existing = getExtension(token, EXTENSION_CONTRAST_WITH);
  if (!Array.isArray(existing)) return;
  token.$extensions![EXTENSION_CONTRAST_WITH] = existing.filter(
    (ext) => !ext.color?.$extensions?.[EXTENSION_RESOLVED_FROM],
  );
};

/**
 * Add "nl.nldesignsystem.contrast-with" to color $extensions for known background/foreground colors in basis tokens
 */
export const addBasisContrastExtensions = (rootConfig: Record<string, unknown>) => {
  walkColors(rootConfig, (color, path) => {
    if (path.at(0) !== 'basis') return;

    const lastPath = path.at(-1)! as ForegroundColorKey | BorderColorKey;

    // Check that we have listed this color to have a known contrast counterpart
    if ((!isForegroundColor(lastPath) && !isBorderColor(lastPath)) || !(lastPath in CONTRAST) || !CONTRAST[lastPath]) {
      return;
    }

    // WARNING: we currently skip contrast checking for disabled colors because start-theme and ma-theme do not comply
    const parentPath = path.at(-2);
    if (parentPath !== undefined && SKIP_CONTRAST_EXTENSION.has(parentPath)) return;

    clearComputedContrastExtensions(color);

    // Loop over the expected ratios:
    for (const [backgroundName, expectedRatio] of Object.entries(CONTRAST[lastPath])) {
      // Build the path to the background color relative to where we found the foreground
      // path.slice(0, -1) removes the last element (the color name)
      const lookupPath = `${path.slice(0, -1).join('.')}.${backgroundName}`;

      // Look for background in the same location as foreground (basis at root)
      const background = dlv(rootConfig, lookupPath);
      if (!background) continue;

      const contrastWith = {
        color: {
          $extensions: {
            [EXTENSION_RESOLVED_FROM]: `{${lookupPath}}`,
          },
          $type: 'color',
          $value: background['$value'] as ColorToken['$value'],
        },
        expectedRatio,
      } satisfies ContrastExtension;

      setExtension(color, EXTENSION_CONTRAST_WITH, [contrastWith]);
    }
  });
  return rootConfig;
};

type ComponentConfig = { color: ColorToken; 'background-color': ColorToken };

/**
 * Ignore-list to skip comparing color-contrast for color combinations at the given path
 */
const componentColorContrastIgnoreList = new Set(['utrecht.form-toggle.hover']);

/**
 * Add "nl.nldesignsystem.contrast-with" to color $extensions for background/foreground colors in component tokens that
 * are defined on the same level/depth
 */
export const addComponentContrastExtensions = (rootConfig: Record<string, unknown>) => {
  walkObject<ComponentConfig>(
    rootConfig,
    (obj, path): obj is ComponentConfig => {
      // Basis tokens have their own contrast settings
      if (path.at(0) === 'basis') return false;

      if (
        isValueObject(obj) &&
        isColorToken(obj['color']) &&
        isColorToken(obj['background-color']) &&
        !componentColorContrastIgnoreList.has(path.join('.'))
      ) {
        // Make sure we only get to compare colors where alpha=1
        const value = isRef(obj['background-color'].$value)
          ? dlv(rootConfig, extractRef(obj['background-color'].$value))?.$value
          : obj['background-color'].$value;
        if (typeof value?.alpha === 'number' && value.alpha === 1) {
          return true;
        }
      }
      return false;
    },
    (obj, path) => {
      const expectedRatio = path.includes('disabled') ? MIN_CONTRAST_DISABLED : MIN_CONTRAST_FUNCTIONAL;

      const foregroundColor = obj['color'];
      const bgColor = obj['background-color'];

      clearComputedContrastExtensions(foregroundColor);

      const contrastExtension = {
        color: {
          $extensions: {
            [EXTENSION_RESOLVED_FROM]: createReference([...path, 'background-color']),
          },
          $type: 'color',
          $value: getActualValue(bgColor),
        },
        expectedRatio,
      } satisfies ContrastExtension;

      setExtension(foregroundColor, EXTENSION_CONTRAST_WITH, [contrastExtension]);
    },
  );

  return rootConfig;
};

export const useOriginalValue = (root: Record<string, unknown>) => {
  walkObject(
    root,
    // Find token with `original` (Style Dictionary convention)
    (token): token is Record<string, unknown> & { original: { $value: TokenReference } } => {
      if (!isValueObject(token)) return false;
      if (!isValueObject(token['original'])) return false;
      if (!Object.hasOwn(token['original'], '$value')) return false;
      return isRef(token['original']['$value']);
    },
    // Place `original.$value` in `$value`
    (token) => {
      token['$value'] = token.original.$value;
    },
  );
  return root;
};

/**
 * @deprecated This was a really confusing name. Use `useOriginalValue()` instead.
 * @alias
 */
export const useRefAsValue = useOriginalValue;

/**
 * Validate a full theme
 * If you want to replace all tokens refs with their actual value, tag on a `.transform(resolveConfigRefs)`
 *
 * @example
 * ```ts
 * const validated = ThemeSchema.safeParse(yourTokensJson);
 * const refsReplacedWithActualValues = ThemeSchema.transform(resolveConfigRefs).safeParse(yourTokensJson);
 * ```
 */
const ThemeShapeSchema = z.looseObject({
  basis: BasisTokensSchema.optional(),
  brand: BrandsSchema.optional(),
});

/**
 * Preprocessing pipeline: applies all transformations before Zod validation.
 * This ensures data is normalized before schema validation.
 * Clones input to avoid mutating the original object.
 */
const preprocessTheme = (input: unknown): Record<string, unknown> => {
  let data = structuredClone(input as Record<string, unknown>);
  // Apply transformations in order
  data = useOriginalValue(data);
  return data;
};

/**
 * Strict preprocessing pipeline: includes all preprocessing for validation.
 * Clones input to avoid mutating the original object.
 */
export const preprocessThemeStrict = (input: unknown): Record<string, unknown> => {
  let data = structuredClone(input as Record<string, unknown>);

  // Get `$extensions['original']['$value'] from Style Dictionary and place it in $value
  data = useOriginalValue(data);
  // Clean up non-token properties for faster processing
  data = removeNonTokenProperties(data);
  // Upgrade legacy token formats to their modern $type/$value - must run before addTokenSubTypeExtensions
  // (which relies on modern types) and before the other processors below (which rely on modern values,
  // e.g. parsed colors/dimensions), so keep this near the front of the pipeline.
  data = upgradeLegacyTokens(data);
  // Add extensions:
  // Add path-based sub-type extensions (e.g. font-size, background-color) to modern-typed tokens
  data = addTokenSubTypeExtensions(data);
  data = addBasisContrastExtensions(data);
  data = addBasisColorScalePositionExtensions(data);
  data = addComponentContrastExtensions(data);
  // Add $value of referenced token in $extensions['resolved-as']
  data = resolveConfigRefs(data);
  return data;
};

export const ThemeSchema = z.unknown().transform(preprocessTheme).pipe(ThemeShapeSchema);

export type Theme = z.infer<typeof ThemeShapeSchema>;

/** Like Theme, but less restrictive and less inference based */
export type ThemeLike = Record<string, unknown>;

const getActualValue = <TValue>(token: { $value: TValue; $extensions?: Record<string, unknown> }): TValue => {
  return (token.$extensions?.[EXTENSION_RESOLVED_AS] as TValue) ?? token.$value;
};

export const StrictThemeSchema = z
  .unknown()
  .transform(preprocessThemeStrict)
  .pipe(ThemeShapeSchema)
  .superRefine(
    (root, ctx) => {
      // Validation 0: check every token's $value against the schema for its $type
      validateTokenValues(root, (issue, tokenPath) => {
        // Replace less specific issues ThemeShapeSchema reported for this token (e.g. basis.*)
        const isForToken = (path: PropertyKey[] = []) =>
          path.length >= tokenPath.length && tokenPath.every((segment, index) => path[index] === segment);
        for (let index = ctx.issues.length - 1; index >= 0; index--) {
          if (isForToken(ctx.issues[index].path)) {
            ctx.issues.splice(index, 1);
          }
        }
        ctx.addIssue({ ...issue });
      });
    },
    // Run even when ThemeShapeSchema reported issues, so those don't hide value errors elsewhere
    { when: () => true },
  )
  .superRefine((root, ctx) => {
    // Validation 1: Check that all token references are valid
    validateRefs(root, root, (error) => {
      ctx.addIssue({
        code: 'custom',
        ERROR_CODE: ERROR_CODES.INVALID_REF,
        message: error.message,
        path: error.path,
      } satisfies InvalidRefIssue);
    });

    // Validation 2: Check that colors have sufficient contrast
    walkColors(root, (token, path) => {
      const comparisons = getExtension(token, EXTENSION_CONTRAST_WITH);
      if (!Array.isArray(comparisons)) return;

      const baseColor = getActualValue<ColorValue>(token);

      for (const { color: background, expectedRatio } of comparisons) {
        const compareColor = getActualValue<ColorValue>(background);

        const contrast = compareContrast(baseColor, compareColor);
        const tokenAPath = path.join('.');
        const tokenBPathRaw = getExtension(background, EXTENSION_RESOLVED_FROM);
        const tokenBPath = tokenBPathRaw ? extractRef(tokenBPathRaw) : undefined;

        if (contrast < expectedRatio) {
          if (!isLintRuleIgnored(token, LINT_RULES.MIN_CONTRAST)) {
            ctx.addIssue(
              createContrastIssue({
                actual: contrast,
                colors: [baseColor, compareColor],
                minimum: expectedRatio,
                path: [...path, '$value'],
                tokens: tokenBPath ? [tokenAPath, tokenBPath] : [tokenAPath],
              }),
            );
          }

          if (!isLintRuleIgnored(tokenBPath ? dlv(root, tokenBPath) : undefined, LINT_RULES.MIN_CONTRAST)) {
            ctx.addIssue(
              createContrastIssue({
                actual: contrast,
                colors: [compareColor, baseColor],
                minimum: expectedRatio,
                path: [...(tokenBPath?.split('.') || []), '$value'],
                tokens: tokenBPath ? [tokenBPath, tokenAPath] : [tokenAPath],
              }),
            );
          }
        }
      }
    });

    // Validation 3: font must have minimum size
    walkDimensions(root, (token, path) => {
      // Sub-type must be font-size
      if (getTokenSubtype(token) !== 'font-size') {
        return;
      }

      // Do not attempt to process refs
      if (!isValueObject(token.$value)) {
        return;
      }

      if (isLintRuleIgnored(token, LINT_RULES.MIN_FONT_SIZE)) {
        return;
      }

      // Require minimum font-size
      if (!validateFontSize(token.$value)) {
        const actual = `${token.$value.value}${token.$value.unit}`;
        ctx.addIssue({
          actual,
          code: 'custom',
          ERROR_CODE: ERROR_CODES.FONT_SIZE_TOO_SMALL,
          input: actual,
          message: `Font-size should be ${MIN_FONT_SIZE_PX}px or ${MIN_FONT_SIZE_REM}rem minimum (got: "${actual}")`,
          minimum: `${MIN_FONT_SIZE_PX}px / ${MIN_FONT_SIZE_REM}rem`,
          origin: 'number',
          path: [...path, '$value'],
        } satisfies MinFontSizeIssue);
      }

      // Require font-size to always use `rem` units
      if (!validateFontSizeUsesRemUnit(token.$value)) {
        const actual = token.$value.unit;
        ctx.addIssue({
          actual,
          code: 'custom',
          ERROR_CODE: ERROR_CODES.FONT_SIZE_NO_REM,
          input: actual,
          message: `Font-size should use \`rem\` unit (got: "${actual}")`,
          path: [...path, '$value'],
        } satisfies FontSizeRemUnitIssue);
      }
    });

    // Validation 4: check that line-heights are unit-less numbers
    walkLineHeights(root, (token, path) => {
      // Refs are OK
      if (isRef(token.$value)) return;

      if (typeof token.$value === 'number') {
        if (!validateMinLineHeight(token.$value) && !isLintRuleIgnored(token, LINT_RULES.MIN_LINE_HEIGHT)) {
          const issue = createMinLineHeightIssue({
            actual: token.$value,
            path: [...path, '$value'],
          });
          ctx.addIssue({ ...issue });
        }
        return;
      }

      if (isLintRuleIgnored(token, LINT_RULES.UNITLESS_LINE_HEIGHT)) {
        return;
      }

      ctx.addIssue({
        code: 'invalid_type',
        ERROR_CODE: ERROR_CODES.UNEXPECTED_UNIT,
        expected: 'number',
        input: token.$value,
        message: `Line-height should be a unitless number (got: ${JSON.stringify(token.$value)})`,
        path: [...path, '$value'],
      } satisfies LineHeightUnitIssue);
    });

    // Validation 5: check that contextual line-heights are large enough
    for (const [fontSizePath, lineHeightPath] of ALL_LINE_HEIGHT_FONT_SIZE_PAIRS) {
      const fontSizeToken = dlv(root, fontSizePath);
      const lineHeightToken = dlv(root, lineHeightPath);

      if (isLintRuleIgnored(lineHeightToken, LINT_RULES.MIN_LINE_HEIGHT)) {
        continue;
      }

      if (fontSizeToken?.$type === 'dimension' && lineHeightToken?.$type === 'dimension') {
        // Make sure we work with actual values, not references
        const fontSizeValue = isRef(fontSizeToken.$value)
          ? fontSizeToken.$extensions[EXTENSION_RESOLVED_AS]
          : fontSizeToken.$value;
        const lineHeightValue = isRef(lineHeightToken.$value)
          ? lineHeightToken.$extensions?.[EXTENSION_RESOLVED_AS]
          : lineHeightToken.$value;

        // Normalize dimensions to px units, even if declared in rem
        const normalizedFontSize = fontSizeValue.unit === 'rem' ? remToPx(fontSizeValue.value) : fontSizeValue.value;
        const normalizedLineHeight =
          lineHeightValue.unit === 'rem' ? remToPx(lineHeightValue.value) : lineHeightValue.value;

        const actualLineHeight = normalizedLineHeight / normalizedFontSize;

        if (!validateMinLineHeight(actualLineHeight)) {
          ctx.addIssue(
            createMinLineHeightIssue({
              actual: actualLineHeight,
              path: [...lineHeightPath.split('.'), '$value'],
            }),
          );
        }
      }
    }

    // Validation 6: a sub-type extension (if set) must be valid for the token's $type
    walkTokens(root, (token, path) => {
      if (!hasInvalidSubtype(token) || isLintRuleIgnored(token, LINT_RULES.VALID_TOKEN_SUBTYPE)) {
        return;
      }

      ctx.addIssue(
        createInvalidTokenSubtypeIssue({
          actual: token.$extensions?.[EXTENSION_TOKEN_SUBTYPE],
          path: [...path, '$extensions', EXTENSION_TOKEN_SUBTYPE],
          tokenType: token.$type,
        }),
      );
    });
  });
