# `<clippy-toggletip>`

Shows a tooltip popup above (or beside) the slotted trigger element on hover or focus. The popup has `role="tooltip"` and is shown purely via CSS `:hover`/`:focus-within`.

- On hover the popup shows after a short delay (`--clippy-toggletip-show-delay`), on focus it shows immediately.
- The popup stays open while the pointer moves onto it.
- Escape hides the popup without moving hover or focus. It shows again once the pointer or focus re-enters the trigger.
- In browsers that support CSS anchor positioning, the popup is positioned relative to the trigger, flips to the opposite side when there is no room, and is not clipped by `overflow` on ancestors.

## Usage

```js
import '@nl-design-system-community/clippy-components/clippy-toggletip';
```

```html
<clippy-toggletip position="block-start">
  <clippy-button purpose="subtle">Copy</clippy-button>
  <span slot="content">Copy to clipboard</span>
</clippy-toggletip>
```

### Keyboard shortcut and accessible description

The `content` slot accepts any HTML, and multiple elements are allowed. When the trigger is a `<clippy-button>`, its `describedBy` is set to the slotted content, so the inner `<button>` gets an accessible description, e.g. "Save, button, Save: Control + S":

```html
<clippy-toggletip>
  <clippy-button icon-only>Save<clippy-icon slot="iconStart">…</clippy-icon></clippy-button>
  <span slot="content">Save: <kbd>Control + S</kbd></span>
</clippy-toggletip>
```

### Hidden trigger

To hide the trigger, put `hidden` on the `<clippy-toggletip>` instead of on the trigger, so the toggletip doesn't take up space.

## Attributes

| Attribute  | Type   | Values                                                         | Default       |
| ---------- | ------ | -------------------------------------------------------------- | ------------- |
| `text`     | string | Deprecated: use the `content` slot instead                     | `''`          |
| `position` | string | `block-start` \| `block-end` \| `inline-start` \| `inline-end` | `block-start` |

An invalid `position` value logs a console warning and falls back to `block-start`.

## Slots

| Slot        | Description                                                         |
| ----------- | ------------------------------------------------------------------- |
| _(default)_ | The trigger element (button, link, or similar)                      |
| `content`   | The tooltip content, used as the description of a `<clippy-button>` |

## CSS custom properties

| Property                              | Description                   | Default                                       |
| ------------------------------------- | ----------------------------- | --------------------------------------------- |
| `--clippy-toggletip-background-color` | Tooltip background            | `--basis-color-default-inverse-bg-document`   |
| `--clippy-toggletip-color`            | Tooltip text color            | `--basis-color-default-inverse-color-default` |
| `--clippy-toggletip-font-size`        | Tooltip font size             | `--basis-text-font-size-sm`                   |
| `--clippy-toggletip-line-height`      | Tooltip line height           | `--basis-text-line-height-sm`                 |
| `--clippy-toggletip-border-radius`    | Tooltip corner radius         | `--basis-border-radius-sm`                    |
| `--clippy-toggletip-padding-block`    | Block (vertical) padding      | `--basis-space-block-sm`                      |
| `--clippy-toggletip-padding-inline`   | Inline (horizontal) padding   | `--basis-space-inline-md`                     |
| `--clippy-toggletip-max-inline-size`  | Maximum tooltip width         | `18rem`                                       |
| `--clippy-toggletip-arrow-size`       | Arrow size                    | `0.5rem`                                      |
| `--clippy-toggletip-offset`           | Gap between trigger and popup | `--clippy-toggletip-arrow-size`               |
| `--clippy-toggletip-show-delay`       | Delay before showing on hover | `300ms`                                       |
| `--clippy-toggletip-z-index`          | Stacking order                | `10`                                          |
