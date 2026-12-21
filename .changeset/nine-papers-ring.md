---
"@nl-design-system-community/clippy-components": minor
---

improve `<clippy-toggletip>` for use as an accessible tooltip: it stays open while the popup is hovered, closes on Escape, shows after a short delay on hover and positions itself with CSS anchor positioning (flipping when there is no room). Tooltip content goes in the new `content` slot, which accepts any HTML and becomes the description of a slotted `<clippy-button>` through `describedBy`. The `text` attribute is deprecated in favour of the `content` slot
