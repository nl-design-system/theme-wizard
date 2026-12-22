import {
  StrictThemeSchema,
  preprocessThemeStrict,
  type Theme as ThemeType,
  type BaseDesignToken,
  EXTENSION_RESOLVED_AS,
  stringifyToken,
  EXTENSION_RESOLVED_FROM,
  getTokenSubtype,
  walkTokens,
  SKIP,
  setExtension,
  EXTENSION_CONTRAST_WITH,
  addComponentContrastExtensions,
  addBasisContrastExtensions,
  upgradeLegacyTokens,
  addTokenSubTypeExtensions,
  resolveConfigRefs,
  useOriginalValue,
  removeExtensions,
  EXTENSION_REFERENCED_AT,
  EXTENSION_REFERENCE_COUNT,
  addTokenCountExtensions,
  addTokenPathExtensions,
  EXTENSION_TOKEN_PATH,
  EXTENSION_USAGE_COUNT,
  TokenGroup,
} from '@nl-design-system-community/design-tokens-schema';
import startTokens from '@nl-design-system-unstable/start-design-tokens/dist/tokens.json';
import { dequal } from 'dequal';
import dlv from 'dlv';
import { dset } from 'dset';
import ValidationIssue, { groupValidationIssues, type ValidationIssueGroup } from '../ValidationIssue';
import { flattenTokens, refToCssVariable } from './lib';
import { createStylesheet, setToken, unsetToken } from './token-stylesheet';

export default class Theme {
  name = 'wizard';
  readonly #defaults: TokenGroup; // Every Theme has private defaults to revert to.
  #modified: boolean = false;
  #tokens: TokenGroup = Object.create(null); // In practice this will be set via the this.tokens() setter in the constructor
  readonly #rule: CSSRule;
  readonly #stylesheet: CSSStyleSheet;
  #validationIssues: ValidationIssue[] | null = null; // null means not validated yet
  #issueGroups: ValidationIssueGroup[] | null = null; // null means not grouped yet

  /**
   * Flatten a nested TokenGroup object into a flat map of token paths to DesignToken objects.
   * @param tokens
   * @returns
   */
  static flatten(tokens: TokenGroup): Record<string, BaseDesignToken> {
    return flattenTokens(tokens);
  }

  /**
   * @param tokens Default token set for the theme, defaults to start tokens. Resetting a theme will revert to these tokens.
   * @param source Theme to copy state from without re-running processors, validation or CSS generation (used by `clone()`).
   */
  constructor(tokens?: TokenGroup, source?: Theme) {
    if (source) {
      this.#defaults = source.#defaults;
      this.#rule = source.#rule;
      this.#stylesheet = source.#stylesheet;
      this.#tokens = source.#tokens;
      this.#modified = source.#modified;
      this.#validationIssues = source.#validationIssues && [...source.#validationIssues];
      this.#issueGroups = source.#issueGroups && [...source.#issueGroups];
      return;
    }
    // Don't parse: Start contains upstream values DTCG can't express, those surface as validation issues instead
    this.#defaults = structuredClone(tokens || (preprocessThemeStrict(startTokens) as TokenGroup));
    const [styleSheet, rule] = createStylesheet();
    this.#rule = rule;
    this.#stylesheet = styleSheet;
    this.#runThemeProcessors(this.#defaults);
    this.tokens = structuredClone(this.#defaults);
  }

  /**
   * Creates a new Theme instance with the same state, without re-running validation or CSS generation.
   * Use this instead of `new Theme()` when you need a new reference for Lit context change detection.
   */
  clone(): Theme {
    return new Theme(undefined, this);
  }

  get defaults() {
    return this.#defaults;
  }

  get modified() {
    return this.#modified;
  }

  get stylesheet() {
    return this.#stylesheet;
  }

  get tokens() {
    return this.#tokens;
  }

  set tokens(values: TokenGroup) {
    this.#modified = !dequal(this.#defaults, values);
    this.#validationIssues = null;
    this.#issueGroups = null;
    this.#tokens = values;
    this.toCSS();
  }

  // Updates a single token value at the given path, preserving other properties and extensions of the token.
  // Unlike the non-private instance method `updateAt`, this method does not mark the theme as modified.
  static #updateAt(tokens: TokenGroup, path: string, value: BaseDesignToken['$value']) {
    const { $extensions, ...original } = dlv(tokens, path);
    removeExtensions(tokens, {
      include: [
        EXTENSION_RESOLVED_AS, // value is changing, it may no longer be valid
        EXTENSION_RESOLVED_FROM, // value is changing, it may no longer be valid
        EXTENSION_CONTRAST_WITH, // The value might change a ref, so need to re-caculate the extension
      ],
    });
    dset(tokens, path, {
      ...original,
      $extensions,
      $value: value,
    });
  }

  #runThemeProcessors(tokens: TokenGroup) {
    useOriginalValue(tokens);
    upgradeLegacyTokens(tokens);
    addTokenSubTypeExtensions(tokens);
    addComponentContrastExtensions(tokens);
    addBasisContrastExtensions(tokens);
    resolveConfigRefs(tokens);
    removeExtensions(tokens, {
      include: [EXTENSION_REFERENCED_AT, EXTENSION_REFERENCE_COUNT, EXTENSION_TOKEN_PATH, EXTENSION_USAGE_COUNT],
    });
    addTokenCountExtensions(tokens);
    addTokenPathExtensions(tokens);
    return tokens;
  }

  // Updates an existing token's value, or adds the token when the theme doesn't have it yet
  static #applyToken(tokens: TokenGroup, path: string, token: Partial<BaseDesignToken>) {
    if (dlv(tokens, path)) {
      Theme.#updateAt(tokens, path, token.$value);
    } else {
      dset(tokens, path, structuredClone(token));
    }
  }

  // Single write path for all public update methods
  #commit(entries: Iterable<[string, Partial<BaseDesignToken>]>) {
    const tokens = structuredClone(this.#tokens);
    for (const [path, token] of entries) {
      Theme.#applyToken(tokens, path, token);
    }
    this.#runThemeProcessors(tokens);
    this.tokens = tokens;
  }

  updateAt(path: string, value: BaseDesignToken['$value']) {
    this.updateMany([{ path, value }]);
  }

  updateMany(values: { path: string; value: BaseDesignToken['$value'] }[]) {
    this.#commit(values.map(({ path, value }) => [path, { $value: value }]));
  }

  // Applies a nested token tree, e.g. from a component preset
  applyTokens(values: Record<string, unknown>) {
    this.#commit(Object.entries(flattenTokens(values)));
  }

  // Replaces all tokens with external input (upload, storage), running the processors the setter skips.
  load(tokens: TokenGroup) {
    this.tokens = this.#runThemeProcessors(structuredClone(tokens));
  }

  setGroupExtension(groupPath: string, extensionKey: string, value: unknown): void {
    const group = dlv(this.#tokens, groupPath);
    if (group && typeof group === 'object') {
      setExtension(group as BaseDesignToken, extensionKey, value);
    }
  }

  resetAt(path: string) {
    const defaultValue = dlv(this.#defaults, path);
    this.updateAt(path, defaultValue?.$value);
  }

  at(path: string): BaseDesignToken {
    return dlv(this.tokens, path);
  }

  issuesAt(path: string): ValidationIssue[] {
    return this.issues.filter((issue) => issue.path.startsWith(path));
  }

  get errorCount(): number {
    return this.issues.length;
  }

  /**
   * Issues grouped for display: contrast issues on coupled or referencing tokens are merged
   * into a single group, so one displayed issue can carry a details/summary of all connected
   * issues. `issues` and `errorCount` still expose the raw, ungrouped issues.
   */
  get groupedIssues(): ValidationIssueGroup[] {
    this.#issueGroups ??= groupValidationIssues(this.issues, this.#tokens);
    return this.#issueGroups;
  }

  get issues(): ValidationIssue[] {
    this.#validationIssues ??= Theme.#validateTheme(this.#tokens);
    return this.#validationIssues;
  }

  static #validateTheme(theme: TokenGroup): ValidationIssue[] {
    const result = StrictThemeSchema.safeParse(theme as ThemeType);

    if (result.success) {
      return [];
    }

    return (result.error.issues || []).map((issue) => new ValidationIssue(issue));
  }

  reset() {
    this.tokens = structuredClone(this.#defaults);
    this.#modified = false;
  }

  toLegacyTokens(): TokenGroup {
    const legacyTokens = structuredClone(this.tokens);

    walkTokens(legacyTokens, (token) => {
      // Compute the stringified value before renaming $type, since stringifyToken dispatches on the original type.
      if (typeof token.$value !== 'string' && typeof token.$value !== 'number') {
        token.$value = stringifyToken(token);
      }

      const subtype = getTokenSubtype(token);
      if (subtype === 'font-size') {
        token.$type = 'fontSize';
      } else if (subtype === 'font-weight') {
        token.$type = 'fontWeight';
      } else if (subtype === 'line-height') {
        token.$type = 'lineHeight';
      }

      return SKIP;
    });

    return legacyTokens;
  }

  toCSS() {
    const stringifiableTypes = new Set(['color', 'dimension', 'fontFamily', 'number', 'shadow']);

    walkTokens(this.tokens, (token, path) => {
      let stringified = token.$value;

      if (typeof stringified !== 'string' && typeof stringified !== 'number' && stringifiableTypes.has(token.$type)) {
        stringified = stringifyToken(token);
      }

      if (stringified === 'undefined') {
        unsetToken(this.#rule, path);
      } else if (typeof stringified === 'string' || typeof stringified === 'number') {
        // Only set tokens that we've confirmed to be strings or numbers. CSS will ignore
        // it otherwise and this should not happen anyway, so this is a fail-safe.
        setToken(this.#rule, path, refToCssVariable(stringified.toString()));
      }
      // Prevent walking deeper into the token's extensions
      return SKIP;
    });

    return this.#rule.cssText;
  }

  get css() {
    return this.#rule.cssText;
  }
}
