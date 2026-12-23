import { css } from 'lit';

export default css`
  :host(:not([hidden])) {
    display: inline-block;
  }

  /* Remove the whitespace below the color sample */
  .nl-color-sample {
    color: var(--_clippy-internal-color-sample-color);
    vertical-align: middle;
  }

  .clippy-color-sample__figure {
    margin-block: var(--basis-space-none);
    margin-inline: var(--basis-space-none);
  }
`;
