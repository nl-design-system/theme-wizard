# `<clippy-card-issue>`

- A card for displaying an issue — extends [`clippy-card`](../clippy-card/README.md) for the card chrome and its `header`/`body`/`footer` slots (the `pre-header` region is not rendered).
- Set `title` (and optionally `headingLevel`) to render the issue title as a [`clippy-heading`](../clippy-heading/README.md) in the header — or slot your own `header` content to override it.

```html
<clippy-card-issue severity="warning" title="Issue title" headingLevel="2">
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
- Renders the `title` as a `clippy-heading` fallback in the `header` slot, at `headingLevel` (default `2`)
- Renders a severity icon in the header, after the header content

## Slots

| Slot     | Description                                                                        |
| -------- | ---------------------------------------------------------------------------------- |
| `header` | Card heading region; when filled, it overrides the `title`/`headingLevel` fallback |
| `body`   | Main card content                                                                  |
| `footer` | Footer content, e.g. actions or metadata                                           |

The `pre-header` slot of `clippy-card` is intentionally not rendered by this component.

## Attributes

| Attribute      | Description                                                                          |
| -------------- | ------------------------------------------------------------------------------------ |
| `severity`     | Severity of the issue: `"info"` (default), `"positive"`, `"negative"` or `"warning"` |
| `title`        | Issue title, rendered as the `clippy-heading` fallback in the `header` slot          |
| `headingLevel` | Heading level of the `title` fallback, `2` by default                                |
