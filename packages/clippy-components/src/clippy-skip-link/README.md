# `<clippy-skip-link>`

A skip link that lets keyboard users jump directly to the main content of a page. By default the link is always visible; set `visible-on-focus` to hide it until it receives keyboard focus.

Based on NL Design System skip link. See the [NL Design System skip link documentation](https://nldesignsystem.nl/skip-link) for available design tokens and guidelines.

## Usage

```js
import '@nl-design-system-community/clippy-components/clippy-skip-link';
```

```html
<body>
  <clippy-skip-link href="#main">Skip to main content</clippy-skip-link>
  <main id="main"></main>
</body>
```

## Visibility

The component maps its properties to the `nl-skip-link` modifier classes:

```html
<!-- Always visible, pinned in place (nl-skip-link--visible) -->
<clippy-skip-link href="#main" visible>Skip to main content</clippy-skip-link>

<!-- Hidden until keyboard focus (nl-skip-link--visible-on-focus) -->
<clippy-skip-link href="#main" visible-on-focus>Skip to main content</clippy-skip-link>
```

With no modifier class the base `.nl-skip-link` styling applies and the link is always visible in the normal flow. When both `visible` and `visible-on-focus` are set, `nl-skip-link--visible` wins and the link stays visible.

## Attributes & properties

| Attribute / Property | Type    | Values                        | Default |
| -------------------- | ------- | ----------------------------- | ------- |
| `href`               | string  | URL or fragment, e.g. `#main` | `''`    |
| `visible`            | boolean | `true` \| `false`             | `false` |
| `visible-on-focus`   | boolean | `true` \| `false`             | `false` |

## Slots

| Slot        | Description                            |
| ----------- | -------------------------------------- |
| _(default)_ | Link text, e.g. "Skip to main content" |

## Parts

| Part   | Description                         |
| ------ | ----------------------------------- |
| `link` | Styling hook for the anchor element |
