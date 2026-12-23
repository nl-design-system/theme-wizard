# @nl-design-system-community/clippy-components

## 3.17.0

### Minor Changes

- 2ef56a2: Correct labelling for `clippy-color-sample` as per: https://nldesignsystem.nl/color-sample

## 3.16.1

### Patch Changes

- Updated dependencies [288d0fd]
  - @nl-design-system-community/design-tokens-schema@2.10.0

## 3.16.0

### Minor Changes

- 7507fdd: improve `<clippy-toggletip>` for use as an accessible tooltip: it stays open while the popup is hovered, closes on Escape, shows after a short delay on hover and positions itself with CSS anchor positioning (flipping when there is no room). Tooltip content goes in the new `content` slot, which accepts any HTML and becomes the description of a slotted `<clippy-button>` through `describedBy`. The `text` attribute is deprecated in favour of the `content` slot

## 3.15.0

### Minor Changes

- 80240cc: Add `clippy-skip-link` component

### Patch Changes

- 6950996: In `clippy-color-sample`, the `style` attribute is set via `this.style.setProperty` instead of in the template. This to satisfy the CSP rules of nldesignsystem.nl
- 181a0c7: The button around `color-sample` in `clippy-token-table-color` now correctly indicates the opening of a dialog element.

## 3.14.0

### Minor Changes

- 83d4dfe: add `describedBy` property to `<clippy-button>` that sets `ariaDescribedByElements` on the inner button, so it can reference elements across shadow boundaries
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

- 03605d9: replace `controls=""` with `ariaControlsElements` in `<clippy-content-select>`
- f232247: `clippy-side-navigation` now displays current states better on the root level
- 03605d9: add missing `role=cell` to `<clippy-token-table>`

## 3.13.0

### Minor Changes

- 361f7c7: `clippy-button` exposes it's nested button
  `clippy-page-header` now correctly connects the button to the drawer with `ariaControlsElements`

### Patch Changes

- 8d28820: `clippy-token-table-color` now correctly contains it's table within parent pages
- f9d5d79: `clippy-side-navigation` now properly contains it’s contents in chromium browsers

## 3.12.0

### Minor Changes

- 060e0aa: add default sorting to `<clippy-token-group-table>` per NLDS conventions
- 799ba59: Add `clippy-card-issue` component
  `clippy-heading` supports a `heading` part as styling hook

### Patch Changes

- Updated dependencies [666423f]
- Updated dependencies [e2f7933]
- Updated dependencies [6a0a2af]
  - @nl-design-system-community/design-tokens-schema@2.9.0

## 3.11.2

### Patch Changes

- 940373f: - Add `lang` to the input of `<clippy-lang-combobox>` when it shows the autonym of the selected language

## 3.11.1

### Patch Changes

- 4de7643: - Add `user-select: none` to `<clippy-toggletip>` popover
  - Add button to `<clippy-token-group-table>` to copy token path as CSS variable
  - Render token references in `<clippy-token-group-table>` as an NL Data Badge
  - Add `label=""` attribute to `<clippy-token-group-table>`
  - Add `label=""` attribute to `<clippy-token-sample-text>`
  - Add `label=""` attribute to `<clippy-token-sample>`

## 3.11.0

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
  - @nl-design-system-community/design-tokens-schema@2.8.1

## 3.10.1

### Patch Changes

- 49e1cd9: clippy-split-button: wrap a long start label onto multiple lines, with the end button stretched to the same height

## 3.10.0

### Minor Changes

- 6d8ea10: `clippy-layout` now prevents horizontal overflowing
  `clippy-token-table-color` renders on it's own composite layer, preventing overflowing the page
- c0b82fe: fix: Update `clippy-html-image` component with
    - Choice between interactive and inert examples
    - Allow forced colors mode in examples, but allow exceptions

### Patch Changes

- 99fb095: `clippy-combobox` now has a styled label
  `color-scale-generator` now also has an action profile, and exports the profiles
  Add a `wizard-form-colorscale` to `theme-wizard-app`.
- Updated dependencies [243fe80]
  - @nl-design-system-community/design-tokens-schema@2.8.0

## 3.9.0

### Minor Changes

- d293cfd: `clippy-side-navigation` now supports `hideUntilCurrent` where subitems are hidden until atleast one of the nested subitems is the current page.
- 3bcc4e7: feat(clippy-components): clippy-split-button

## 3.8.3

### Patch Changes

- Updated dependencies [b77322a]
  - @nl-design-system-community/design-tokens-schema@2.7.0

## 3.8.2

### Patch Changes

- 650f8ca: Stop bundling JavaScript dependencies, so they can be shared with other packages. css-scraper and design-tokens-schema are now also marked as side-effect free and publish one file per module, so unused code can be tree-shaken
- Updated dependencies [650f8ca]
  - @nl-design-system-community/design-tokens-schema@2.6.1

## 3.8.1

### Patch Changes

- 07b5365: make sure colors are always rendered in the correct order for clippy-token-table-color
- Updated dependencies [d43a2b9]
  - @nl-design-system-community/design-tokens-schema@2.6.0

## 3.8.0

### Minor Changes

- 451a7d9: Add `clippy-content-select` component

### Patch Changes

- 4cffa3c: Fix scrolling and overflow issues in `clippy-modal`

## 3.7.0

### Minor Changes

- 9af3fc1: ## Clippy components
  
  refactor: Adjusted the minimum height of `clippy-navigation-bar` to the min-target-size + clippy-page-header padding.
  
  ## Theme Wizard
  
  refactor: navigation.config.ts reverts back to initial mechanism to set the current page.
  refactor: `wizard-page-header` now sets toplevel items to current when a sub-item is current for the navigation bar.
- 1c4ce7a: Add `clippy-breadcrumb-navigation` component
- 38055c9: feat: add `<clippy-theme-provider>` component
- 30ccd7f: Add `clippy-table-of-contents` component

### Patch Changes

- a4c7f91: ## Clippy Components
  
  - `clippy-layout` now prevents inner children to stretch/overflow the grid cells.
  - `clippy-page-layout` correctly propagates the `--clippy-page-layout-content-max-inline-size` to inner elements.
  - `clippy-page-layout` now exposes its types
  
  ## Theme Wizard App
  
  - Custom property overrides are now moved from `wizard-layout` to `wizard-app`
  
  ## Theme Wizard Website
  
  - `MainLayout` is now the layout which handles everything regarding page navigation and responsiveness.
  - Every page template extends `MainLayout`
- Updated dependencies [c642de5]
- Updated dependencies [7b8ccab]
  - @nl-design-system-community/design-tokens-schema@2.5.0

## 3.6.0

### Minor Changes

- 4ff8681:
  - feat: Add `clippy-layout` component
  - feat: `clippy-page-layout` exposes new generic padding custom properties
  - feat: Add `layout-block-alignment` attribute to `clippy-page-layout`
  - refactor: Removed `clippy-layout-detail` and `clippy-layout-overview` in favor of `clippy-layout`
  - refactor: Changed breakpoint in `clippy-page-header` to align with layout breakpoints

## 3.5.0

### Minor Changes

- 3923e35: Add `clippy-layout-overview` component
  Updated `clippy-layout-detail` component to extend `clippy-layout-overview`
  `clippy-page-layout` exposes new generic padding custom properties
- 14e6570: Add `clippy-main` component
  Add `clippy-layout-detail` component
  Changed breakpoint in `clippy-page-header` to align with layout breakpoints

## 3.4.0

### Minor Changes

- af0ed6e: Add `clippy-page-layout` component
  Update `theme-wizard-layout` to use `clippy-page-layout`
- 9ebc7d9: Add `clippy-card` and `clippy-card-as-link`
- 9ebc7d9: Add `clippy-side-navigation` component
- 9ebc7d9: Add `clippy-drawer` component
- 9ebc7d9: Add `clippy-navigation-bar` component
- c65eac1: Add `clippy-page-header` component
  Add `subtle-inverse` purpose to `clippy-button`
  Add `expanded` and `controls` properties to `clippy-button`
  Add `isSlotEmpty()` helper

## 3.3.0

### Minor Changes

- b729804: Add `clippy-graph-paper` component
- 816f086: Add `clippy-stack` component
- 816f086: Add `clippy-token-table-color` component
- 816f086: Add `clippy-token-table` component
- 816f086: Add `clippy-token-detail` component
- 816f086: Add `clippy-token-sample-spacing` component
- 9f2df2b: 
  - `clippy-color-sample` renders different aspect ratios correctly
  - `clippy-color-sample` supports a label attribute
- 816f086: Add `clippy-token-sample-border` component
- 271f427: - Add `clippy-token-sample` component as a wrapper for other `clippy-token-sample-X` components.
- 816f086: Add `clippy-token-sample-text` component

### Patch Changes

- 0589fca: Update all dependencies to latest

## 3.2.0

### Minor Changes

- a2373d3: add `clippy-task-navigation`

### Patch Changes

- d690e13: Clippy combobox has better invalid styling

## 3.1.0

### Minor Changes

- 7ea0e0b: Export @safeCustomElement decorator from clippy-components package

## 3.0.0

### Major Changes

- 99705bb: # Clippy Combobox

  ## `<clippy-combobox>` (base)
  - feat: show color and font-family previews in option list (#584)
  - feat: accept values immediately on blur without requiring Enter (#643)
  - feat: improved option filtering — searches label and description (#538)
  - fix: prevent infinite loop in value/query synchronization; add debounce to external data fetching (#549)
  - fix: option tap-target size and inline paddings

  ## `<clippy-color-combobox>`
  - feat: filter options by visual color proximity using ΔE 2000, in addition to label text (#569)
  - feat: localized color name search (e.g. searching "oranje" in Dutch finds orange colors)

  ## `<clippy-font-combobox>`
  - feat: renders each option in its own font-family with lazy stylesheet loading via `IntersectionObserver`
  - feat: exports `Option` type for consumers who extend or compose this component

  ## `<clippy-lang-combobox>`
  - fix: inherits all base combobox stability and UX improvements listed above

  ## `<clippy-token-combobox>`
  - feat: new component added to `clippy-components`; supports token types `color`, `dimension`, `fontFamily`, and `number` with type-appropriate filtering and in-list previews

  ## `<clippy-story-preview>`
  - feat: new component moved from `theme-wizard-app` (`<wizard-story-preview>`) into `clippy-components`

  ## `<clippy-color-sample>`
  - feat: new component moved from `theme-wizard-app` (`<wizard-color-sample>`) into `clippy-components`

  ## `<clippy-toggletip>`
  - feat: new component added to `clippy-components`

  ## `<clippy-reset-theme>`
  - feat: new component moved from `theme-wizard-app` (`<wizard-reset-theme>`) into `clippy-components`

  ## `<clippy-react-element>`
  - feat: new component moved from `theme-wizard-app` (`<wizard-react-element>`) into `clippy-components`

  ## `<clippy-modal>`
  - fix: restore styling broken by upstream `@amsterdam` scope package upgrade

### Minor Changes

- f38687e: Moved wizard-token-combobox to clippy-components

### Patch Changes

- ac22f7c: - clippy-combobox option tap size and paddings
- 1f6a092: clippy-font-combobox exports its Option type

## 2.1.0

### Minor Changes

- 9b430c2: feat: add `<clippy-story-preview>` element
  breaking(theme-wizard-app): removed `<wizard-story-preview>`; use `<clippy-story-preview>` instead from `@nl-design-system-community/clippy-components`.
- 3403564: feat: add `<clippy-color-sample>`
  breaking(theme-wizard-app): removed `<wizard-color-sample>` and moved into clippy-components as `<clippy-color-sample>`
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

- f3aa948: feat: add `clippy-reset-theme` element

  breaking(theme-wizard-app): `wizard-reset-theme` has moved to clippy-components, use `clippy-reset-theme` instead.

- cf9f242: add root and component-level readmes to clippy-components
- 8f09e97: feat: add `<clippy-react-element>`

  breaking(theme-wizard-app): remove `<wizard-react-element>`; Use `@nl-design-system-community/clippy-components`'s `<clippy-react-element>` instead.

### Patch Changes

- 6978936: Major version bumps for TypeScript, EsLint, Stylelint, npm-check-updates, npm-package-json-lint
- f186377: chore(deps): upgrade all `@utrecht` scoped dependencies
- f9048c5: chore: upgrade all `@amsterdam` scope packages
  fix: restore styling of `clippy-modal`

  Upgrading start tokens in [#667](https://github.com/nl-design-system/theme-wizard/pull/667) broke the custom property mapping of clippy-modal because the `todo.modal-dialog.*` tokens were [removed in v3.0.0](https://github.com/nl-design-system/themes/blob/main/packages/start-design-tokens/CHANGELOG.md#300). Removing the now obsolete mapping solves the issue.

- 329d763: Minor and patch updates except for vitest in design-tokens-schema

## 2.0.0

### Major Changes

- 0e5176a: Fix heading bug in clippy-modal and change attribute naming for action labels (`confirm-label` and `cancel-label`). Add storybook docs and tests.

## 1.2.0

### Minor Changes

- 249d690: Clippy modal with candidate nl-button and tabler icon

### Patch Changes

- 06acdf8: ClippyButton naming

## 1.1.0

### Minor Changes

- e491549: clippy-button based on @nl-design-system-candidate/button-css

## 1.0.0

### Major Changes

- 9d9bc9b: Initial release of this package. Releases are currently meant for internal usage. Use at your own risk!
