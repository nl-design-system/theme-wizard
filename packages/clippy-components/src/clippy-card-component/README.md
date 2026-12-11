# `<clippy-card-component>`

- A list item representing a single component — extends [`clippy-card-as-link`](../clippy-card-as-link/README.md), so the whole item is clickable via a single `<a slot="link">`.
- Barebones for now; this component will be developed further.

```html
<clippy-card-component>
  <h2 slot="header">Button</h2>
  <p slot="body">A button for actions.</p>
  <a slot="link" href="/components/button">Ga naar <q>Button</q></a>
</clippy-card-component>
```

## Usage

```js
import '@nl-design-system-community/clippy-components/clippy-card-component';
```

## Features

- Builds on `clippy-card-as-link` for the clickable card and its slots

## Slots

| Slot         | Description                                                                  |
| ------------ | ---------------------------------------------------------------------------- |
| `link`       | The item's link — a direct-child `<a href>`; its text is the accessible name |
| `pre-header` | Content above the header, e.g. a status/category label                       |
| `header`     | Item heading region                                                          |
| `body`       | Main item content                                                            |
| `footer`     | Footer content, e.g. actions or metadata                                     |
