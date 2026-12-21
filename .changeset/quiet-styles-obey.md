---
"@nl-design-system-community/clippy-components": patch
---

In `clippy-color-sample`, the `style` attribute is set via `this.style.setProperty` instead of in the template. This to satisfy the CSP rules of nldesignsystem.nl
