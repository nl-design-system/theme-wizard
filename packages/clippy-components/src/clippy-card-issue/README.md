# `<clippy-card-issue>`

- **Low-level building block.** A [`clippy-card`](../clippy-card/README.md) for displaying an issue — extends it for the card chrome and its `header`/`body`/`footer` slots (the `pre-header` region is not rendered).

```html
<clippy-card-issue severity="warning">
  <h2 slot="header">Issue title</h2>
  <p slot="body">Issue description text.</p>
  <div slot="footer">Footer actions</div>
</clippy-card-issue>
```

## Usage

```js
import '@nl-design-system-community/clippy-components/clippy-card-issue';
```

## Features

- Builds on `clippy-card` for its slots and design-token surface

## Slots

| Slot     | Description                              |
| -------- | ---------------------------------------- |
| `header` | Card heading region                      |
| `body`   | Main card content                        |
| `footer` | Footer content, e.g. actions or metadata |

The `pre-header` slot of `clippy-card` is intentionally not rendered by this component.

## Attributes

| Attribute  | Description                                                                          |
| ---------- | ------------------------------------------------------------------------------------ |
| `severity` | Severity of the issue: `"info"` (default), `"positive"`, `"negative"` or `"warning"` |
