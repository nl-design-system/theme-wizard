# @nl-design-system-community/design-tokens-schema

## 2.10.0

### Minor Changes

- 288d0fd: support Tokens Studio `$deprecated` format

## 2.9.0

### Minor Changes

- 666423f: expose validation functions and constants like `MIN_FONT_SIZE` and `validateFontSize`
- 6a0a2af: require all fontSize tokens to use `rem` units

### Patch Changes

- e2f7933: sort FOREGROUND_COLOR_KEYS color-subtle correctly before color-default

## 2.8.1

### Patch Changes

- 2eec08a: ## clippy-components
  
  - add `clippy-token-group-table`
  
  ## theme-wizard-app
  - add wizard-token-group-table as a light wrapper around `clippy-token-group-table`
  
  ## design-tokens-schema
  - fix stringification of tokens with reference value
  - fix missing support for `clippy-token-sample` when `line-height` token has a unit
  - make color-tokens less chatty: do not `console.warn` when trying to parse a reference value

## 2.8.0

### Minor Changes

- 243fe80: feat: add `stringfyBoxShadow()` and `stringifyDuration()`

## 2.7.0

### Minor Changes

- b77322a: feat: improve error message when contrast is too low

## 2.6.1

### Patch Changes

- 650f8ca: Stop bundling JavaScript dependencies, so they can be shared with other packages. css-scraper and design-tokens-schema are now also marked as side-effect free and publish one file per module, so unused code can be tree-shaken

## 2.6.0

### Minor Changes

- d43a2b9: feat: allow linting to ignore specific or all rules on a token

## 2.5.0

### Minor Changes

- c642de5: feat: support parsing of `lineHeights: 'normal'` to `{ $type: 'number', $value: 1.2` }'
- 7b8ccab: feat: add support for validating duration tokens
  feat: add support for validating shadow tokens

## 2.4.0

### Minor Changes

- 495f6f1: chore: add `getExtension()` for type-safe access to `token.$extensions`'
- af5bca7: feat: add `getTokenGroupType(tokenGroup): string`
  feat: add `isTokenGroupOfType(tokenGroup, type): boolean`
  feat: add `getGroupTokens(tokenGroup): BaseDesignToken[]`

## 2.3.0

### Minor Changes

- 93fbbc1: Add validations and string typing for token sub-types

### Patch Changes

- 0589fca: Update all dependencies to latest
- c96d598: Set correct space concept token sub-type for row and column concepts

## 2.2.0

### Minor Changes

- f755621: Stel alle tokens die we weten verplicht ipv stilletjes missende tokens toe te laten
- 6203f8b: zorg dat ook figma.tokens.json gevalideerd kunnen worden
- 94d37bc: Allow multiple JSON input files for validation

## 2.1.1

### Patch Changes

- 6978936: Major version bumps for TypeScript, EsLint, Stylelint, npm-check-updates, npm-package-json-lint
- 329d763: Minor and patch updates except for vitest in design-tokens-schema

## 2.1.0

### Minor Changes

- b570fd2: - feat: add `extractReference()` method to get the value of a ref between `{}`
  - feat: add `isTokenGroup()`

## 2.0.0

### Major Changes

- 11114ce: refactor hoe legacy token types getransformeerd worden

## 1.1.0

### Minor Changes

- 2f34c71: Feat: validate minimum font-size in design token schema

### Patch Changes

- 6fcf52a: Resolve design token references recursively

## 1.0.1

### Patch Changes

- 54a51ee: Add `expertteam-digitale-toegankelijkheid` keyword to npm packages.

## 1.0.0

### Major Changes

- 396ca51: Initial release. Very much work in progress!
