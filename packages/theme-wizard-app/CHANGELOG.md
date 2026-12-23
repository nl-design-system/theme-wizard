# @nl-design-system-community/theme-wizard-app

## 2.7.4

### Patch Changes

- Updated dependencies [2ef56a2]
  - @nl-design-system-community/clippy-components@3.17.0

## 2.7.3

### Patch Changes

- Updated dependencies [288d0fd]
  - @nl-design-system-community/design-tokens-schema@2.10.0
  - @nl-design-system-community/clippy-components@3.16.1
  - @nl-design-system-community/color-scale-generator@1.0.10
  - @nl-design-system-community/css-scraper@1.2.11

## 2.7.2

### Patch Changes

- Updated dependencies [7507fdd]
  - @nl-design-system-community/clippy-components@3.16.0

## 2.7.1

### Patch Changes

- Updated dependencies [80240cc]
- Updated dependencies [6950996]
- Updated dependencies [181a0c7]
  - @nl-design-system-community/clippy-components@3.15.0

## 2.7.0

### Minor Changes

- d4f8e25: `clippy-button` updates
    - Supports aria-haspopup
    - Reflects aria-expanded correctly
    - Added tests
  
  `clippy-page-header` updates
    - correctly communicates it has a popup
    - reflects the expanded state correctly
  
  `wizard-validation-drawer` updates
    - correctly communicates it has a popup
    - reflects the expanded state correctly
    - communicates the amount of issues correctly

### Patch Changes

- Updated dependencies [83d4dfe]
- Updated dependencies [03605d9]
- Updated dependencies [f232247]
- Updated dependencies [d4f8e25]
- Updated dependencies [03605d9]
  - @nl-design-system-community/clippy-components@3.14.0

## 2.6.0

### Minor Changes

- b9dcb05: Added a new `wizard-validation-list` component
  `wizard-validation-drawer` uses `wizard-validation-list`
  `wizard-download-confirmation` uses `wizard-validation-list`

### Patch Changes

- Updated dependencies [361f7c7]
- Updated dependencies [8d28820]
- Updated dependencies [f9d5d79]
  - @nl-design-system-community/clippy-components@3.13.0

## 2.5.0

### Minor Changes

- cb8dc1f: Styled `wizard-validation-drawer`

### Patch Changes

- Updated dependencies [666423f]
- Updated dependencies [060e0aa]
- Updated dependencies [e2f7933]
- Updated dependencies [20010fe]
- Updated dependencies [799ba59]
- Updated dependencies [6a0a2af]
  - @nl-design-system-community/design-tokens-schema@2.9.0
  - @nl-design-system-community/clippy-components@3.12.0
  - @nl-design-system-community/color-scale-generator@1.0.9
  - @nl-design-system-community/css-scraper@1.2.10

## 2.4.2

### Patch Changes

- Updated dependencies [940373f]
  - @nl-design-system-community/clippy-components@3.11.2

## 2.4.1

### Patch Changes

- Updated dependencies [4de7643]
  - @nl-design-system-community/clippy-components@3.11.1

## 2.4.0

### Minor Changes

- 2eec08a: ## clippy-components
  
  - add `clippy-token-group-table`
  
  ## theme-wizard-app
  - add wizard-token-group-table as a light wrapper around `clippy-token-group-table`
  
  ## design-tokens-schema
  - fix stringification of tokens with reference value
  - fix missing support for `clippy-token-sample` when `line-height` token has a unit
  - make color-tokens less chatty: do not `console.warn` when trying to parse a reference value

### Patch Changes

- Updated dependencies [2eec08a]
  - @nl-design-system-community/clippy-components@3.11.0
  - @nl-design-system-community/design-tokens-schema@2.8.1
  - @nl-design-system-community/color-scale-generator@1.0.8
  - @nl-design-system-community/css-scraper@1.2.9

## 2.3.7

### Patch Changes

- Updated dependencies [49e1cd9]
  - @nl-design-system-community/clippy-components@3.10.1

## 2.3.6

### Patch Changes

- 99fb095: `clippy-combobox` now has a styled label
  `color-scale-generator` now also has an action profile, and exports the profiles
  Add a `wizard-form-colorscale` to `theme-wizard-app`.
- Updated dependencies [243fe80]
- Updated dependencies [6d8ea10]
- Updated dependencies [99fb095]
- Updated dependencies [c0b82fe]
  - @nl-design-system-community/design-tokens-schema@2.8.0
  - @nl-design-system-community/clippy-components@3.10.0
  - @nl-design-system-community/color-scale-generator@1.0.7
  - @nl-design-system-community/css-scraper@1.2.8

## 2.3.5

### Patch Changes

- Updated dependencies [d293cfd]
- Updated dependencies [3bcc4e7]
  - @nl-design-system-community/clippy-components@3.9.0

## 2.3.4

### Patch Changes

- Updated dependencies [b77322a]
  - @nl-design-system-community/design-tokens-schema@2.7.0
  - @nl-design-system-community/clippy-components@3.8.3
  - @nl-design-system-community/color-scale-generator@1.0.6
  - @nl-design-system-community/css-scraper@1.2.7

## 2.3.3

### Patch Changes

- Updated dependencies [650f8ca]
  - @nl-design-system-community/clippy-components@3.8.2
  - @nl-design-system-community/css-scraper@1.2.6
  - @nl-design-system-community/design-tokens-schema@2.6.1
  - @nl-design-system-community/color-scale-generator@1.0.5

## 2.3.2

### Patch Changes

- Updated dependencies [07b5365]
- Updated dependencies [d43a2b9]
  - @nl-design-system-community/clippy-components@3.8.1
  - @nl-design-system-community/design-tokens-schema@2.6.0
  - @nl-design-system-community/color-scale-generator@1.0.4
  - @nl-design-system-community/css-scraper@1.2.5

## 2.3.1

### Patch Changes

- Updated dependencies [451a7d9]
- Updated dependencies [4cffa3c]
  - @nl-design-system-community/clippy-components@3.8.0

## 2.3.0

### Minor Changes

- 9af3fc1: ## Clippy components
  
  refactor: Adjusted the minimum height of `clippy-navigation-bar` to the min-target-size + clippy-page-header padding.
  
  ## Theme Wizard
  
  refactor: navigation.config.ts reverts back to initial mechanism to set the current page.
  refactor: `wizard-page-header` now sets toplevel items to current when a sub-item is current for the navigation bar.
- a4c7f91: ## Clippy Components
  
  - `clippy-layout` now prevents inner children to stretch/overflow the grid cells.
  - `clippy-page-layout` correctly propagates the `--clippy-page-layout-content-max-inline-size` to inner elements.
  - `clippy-page-layout` now exposes its types
  
  ## Theme Wizard App
  
  - Custom property overrides are now moved from `wizard-layout` to `wizard-app`
  
  ## Theme Wizard Website
  
  - `MainLayout` is now the layout which handles everything regarding page navigation and responsiveness.
  - Every page template extends `MainLayout`

### Patch Changes

- Updated dependencies [9af3fc1]
- Updated dependencies [a4c7f91]
- Updated dependencies [c642de5]
- Updated dependencies [1c4ce7a]
- Updated dependencies [38055c9]
- Updated dependencies [7b8ccab]
- Updated dependencies [30ccd7f]
  - @nl-design-system-community/clippy-components@3.7.0
  - @nl-design-system-community/design-tokens-schema@2.5.0
  - @nl-design-system-community/color-scale-generator@1.0.3
  - @nl-design-system-community/css-scraper@1.2.4

## 2.2.3

### Patch Changes

- Updated dependencies [4ff8681]
  - @nl-design-system-community/clippy-components@3.6.0

## 2.2.2

### Patch Changes

- Updated dependencies [3923e35]
- Updated dependencies [14e6570]
- Updated dependencies [495f6f1]
- Updated dependencies [af5bca7]
- Updated dependencies [afbc7e1]
  - @nl-design-system-community/clippy-components@3.5.0
  - @nl-design-system-community/design-tokens-schema@2.4.0
  - @nl-design-system-community/color-scale-generator@1.0.2
  - @nl-design-system-community/css-scraper@1.2.3

## 2.2.1

### Patch Changes

- af0ed6e: Add `clippy-page-layout` component
  Update `theme-wizard-layout` to use `clippy-page-layout`
- Updated dependencies [af0ed6e]
- Updated dependencies [9ebc7d9]
- Updated dependencies [9ebc7d9]
- Updated dependencies [9ebc7d9]
- Updated dependencies [9ebc7d9]
- Updated dependencies [c65eac1]
  - @nl-design-system-community/clippy-components@3.4.0

## 2.2.0

### Minor Changes

- b729804: Add `clippy-graph-paper` component

### Patch Changes

- 0589fca: Update all dependencies to latest
- b460298: Publish color-scale-generator as standalone package
- Updated dependencies [b729804]
- Updated dependencies [816f086]
- Updated dependencies [0589fca]
- Updated dependencies [816f086]
- Updated dependencies [816f086]
- Updated dependencies [93fbbc1]
- Updated dependencies [816f086]
- Updated dependencies [816f086]
- Updated dependencies [c96d598]
- Updated dependencies [9f2df2b]
- Updated dependencies [816f086]
- Updated dependencies [271f427]
- Updated dependencies [b460298]
- Updated dependencies [816f086]
  - @nl-design-system-community/clippy-components@3.3.0
  - @nl-design-system-community/css-scraper@1.2.2
  - @nl-design-system-community/design-tokens-schema@2.3.0
  - @nl-design-system-community/color-scale-generator@1.0.1

## 2.1.2

### Patch Changes

- Updated dependencies [a2373d3]
- Updated dependencies [d690e13]
  - @nl-design-system-community/clippy-components@3.2.0

## 2.1.1

### Patch Changes

- Updated dependencies [7ea0e0b]
  - @nl-design-system-community/clippy-components@3.1.0

## 2.1.0

### Minor Changes

- f38687e: Moved wizard-token-combobox to clippy-components
- 94d37bc: Allow multiple JSON input files for validation

### Patch Changes

- Updated dependencies [f755621]
- Updated dependencies [f38687e]
- Updated dependencies [ac22f7c]
- Updated dependencies [1f6a092]
- Updated dependencies [6203f8b]
- Updated dependencies [94d37bc]
- Updated dependencies [99705bb]
  - @nl-design-system-community/design-tokens-schema@2.2.0
  - @nl-design-system-community/clippy-components@3.0.0
  - @nl-design-system-community/css-scraper@1.2.1

## 2.0.0

### Major Changes

- 9b430c2: feat: add `<clippy-story-preview>` element
  breaking(theme-wizard-app): removed `<wizard-story-preview>`; use `<clippy-story-preview>` instead from `@nl-design-system-community/clippy-components`.
- 3403564: feat: add `<clippy-color-sample>`
  breaking(theme-wizard-app): removed `<wizard-color-sample>` and moved into clippy-components as `<clippy-color-sample>`
- f3aa948: feat: add `clippy-reset-theme` element

  breaking(theme-wizard-app): `wizard-reset-theme` has moved to clippy-components, use `clippy-reset-theme` instead.

### Minor Changes

- 9834230: feat: show useful error message when scraping a website fails
- bfc4235: css-scraper
  - feat: add token sub-type for dimension tokens (#595)
  - fix: handle edge case bug on malformed `@import` (#401)
  - chore: update `@projectwallace/css-parser` to 0.13.11 (#673)

  clippy-components
  - feat(clippy-combobox): improve filtering for color combobox (#569)
  - feat(clippy-combobox): show previews for font-family and color (#584)
  - feat: add `<clippy-toggletip>` component (#608)
  - fix(clippy-combobox): several enhancements (#538)
  - fix(clippy-combobox): prevent infinite loop, add debounce (#549)
  - fix(clippy-combobox): accept combobox values immediately on blur instead of after pressing Enter (#643)
  - fix: correct export of `srOnly` styles (#595)

  theme-wizard-app
  - feat: allow manual input for line-height/font-weight (#646)
  - feat: show staged font-family tokens in combobox (#642)
  - feat: component presets (#606)
  - feat: show loading state while scraping CSS (#634)
  - feat: store seed-color extension to show to user in color-scale input (#631)
  - feat: add button to download tokens CSS (#629)
  - feat: add `<wizard-scroll-container>` component (#610)
  - fix: loads of layout fixes (#649, #632)
  - fix: re-compute constrast/resolved-as extensions after change (#645)
  - chore(perf): render CSS to string without using Style Dictionary (#594)

### Patch Changes

- 6978936: Major version bumps for TypeScript, EsLint, Stylelint, npm-check-updates, npm-package-json-lint
- f186377: chore(deps): upgrade all `@utrecht` scoped dependencies
- 6712e2b: chore: align theme-wizard-app with conventions
  - removed 2 unused components
    - `color-select` was never used, we use `wizard-token-input` instead
    - `wizard-color-input` was not used, we use `wizard-token-input` instead
  - renamed some folders to match our naming conventions
    - renamed `app` folder to `wizard-app` and updated imports
    - renamed `sidebar` folder to `wizard-sidebar` and updated imports

  None of this is user-facing. Component names were already correct.

- 329d763: Minor and patch updates except for vitest in design-tokens-schema
- 8f09e97: feat: add `<clippy-react-element>`

  breaking(theme-wizard-app): remove `<wizard-react-element>`; Use `@nl-design-system-community/clippy-components`'s `<clippy-react-element>` instead.

- Updated dependencies [9b430c2]
- Updated dependencies [3403564]
- Updated dependencies [bfc4235]
- Updated dependencies [6978936]
- Updated dependencies [f3aa948]
- Updated dependencies [f186377]
- Updated dependencies [f9048c5]
- Updated dependencies [329d763]
- Updated dependencies [cf9f242]
- Updated dependencies [8f09e97]
- Updated dependencies [9798082]
  - @nl-design-system-community/clippy-components@2.1.0
  - @nl-design-system-community/css-scraper@1.2.0
  - @nl-design-system-community/design-tokens-schema@2.1.1

## 1.0.2

### Patch Changes

- Updated dependencies [b570fd2]
  - @nl-design-system-community/design-tokens-schema@2.1.0
  - @nl-design-system-community/clippy-components@2.0.0
  - @nl-design-system-community/css-scraper@1.1.2

## 1.0.1

### Patch Changes

- Updated dependencies [0e5176a]
  - @nl-design-system-community/clippy-components@2.0.0

## 1.0.0

### Major Changes

- 564c52e: Publish experimental components for the NL Design System Theme Wizard app.

### Patch Changes

- Updated dependencies [11114ce]
  - @nl-design-system-community/design-tokens-schema@2.0.0
  - @nl-design-system-community/clippy-components@1.2.0
  - @nl-design-system-community/css-scraper@1.1.1

## 0.0.6

### Patch Changes

- Updated dependencies [249d690]
- Updated dependencies [06acdf8]
  - @nl-design-system-community/clippy-components@1.2.0

## 0.0.5

### Patch Changes

- Updated dependencies [e491549]
  - @nl-design-system-community/clippy-components@1.1.0

## 0.0.4

### Patch Changes

- Updated dependencies [168d321]
- Updated dependencies [6fcf52a]
- Updated dependencies [2f34c71]
  - @nl-design-system-community/css-scraper@1.1.0
  - @nl-design-system-community/design-tokens-schema@1.1.0

## 0.0.3

### Patch Changes

- Updated dependencies [9d9bc9b]
- Updated dependencies [05adfae]
  - @nl-design-system-community/clippy-components@1.0.0
  - @nl-design-system-community/css-scraper@1.0.2

## 0.0.2

### Patch Changes

- 54a51ee: Add `expertteam-digitale-toegankelijkheid` keyword to npm packages.
- Updated dependencies [54a51ee]
  - @nl-design-system-community/design-tokens-schema@1.0.1
  - @nl-design-system-community/css-scraper@1.0.1

## 0.0.1

### Patch Changes

- Updated dependencies [396ca51]
  - @nl-design-system-community/design-tokens-schema@1.0.0
  - @nl-design-system-community/css-scraper@1.0.0
