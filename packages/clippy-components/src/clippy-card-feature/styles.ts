import { css } from 'lit';

export default css`
  :host(:not([hidden])) {
    display: grid;
  }

  :host {
    --clippy-card-background-color: var(--basis-color-default-bg-default);
    --clippy-card-border-color: var(--basis-color-default-border-subtle);
    --clippy-card-pre-header-padding-inline-start: var(--basis-space-inline-3xl);
    --clippy-card-pre-header-padding-inline-end: var(--basis-space-inline-3xl);
    --clippy-card-pre-header-padding-block-start: var(--basis-space-block-3xl);

    container-name: clippy-card-features;
    container-type: inline-size;
  }

  /* Prevents a slotted image from overflowing the container */
  ::slotted(img) {
    max-inline-size: 100%;
  }
`;
