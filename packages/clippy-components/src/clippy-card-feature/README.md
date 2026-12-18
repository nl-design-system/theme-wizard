# `<clippy-card-feature>`

- A list item representing a single feature — extends [`clippy-card-as-link`](../clippy-card-as-link/README.md), so the whole item is clickable via a single `<a slot="link">`.
- Barebones for now; this component will be developed further.

```html
<clippy-card-feature>
  <h2 slot="header">Thema</h2>
  <p slot="body">Pas kleuren en typografie aan.</p>
  <a slot="link" href="/features/thema">Ga naar <q>Thema</q></a>
</clippy-card-feature>
```

## Usage

```js
import '@nl-design-system-community/clippy-components/clippy-card-feature';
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
