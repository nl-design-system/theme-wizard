import { css } from 'lit';

export default css`
  :host(:not([hidden])) {
    display: block;
  }

  :host {
    --nl-heading-level-1-margin-block-start: var(--nl-heading-level-3-margin-block-start);
    --nl-heading-level-1-margin-block-end: var(--nl-heading-level-3-margin-block-end);
    --nl-heading-level-1-line-height: var(--nl-heading-level-3-line-height);
    --nl-heading-level-1-font-weight: var(--nl-heading-level-3-font-weight);
    --nl-heading-level-1-font-size: var(--nl-heading-level-3-font-size);
    --nl-heading-level-1-font-family: var(--nl-heading-level-3-font-family);
    --nl-heading-level-1-color: var(--nl-heading-level-3-color);
    --nl-heading-level-2-margin-block-start: var(--nl-heading-level-4-margin-block-start);
    --nl-heading-level-2-margin-block-end: var(--nl-heading-level-4-margin-block-end);
    --nl-heading-level-2-line-height: var(--nl-heading-level-4-line-height);
    --nl-heading-level-2-font-weight: var(--nl-heading-level-4-font-weight);
    --nl-heading-level-2-font-size: var(--nl-heading-level-4-font-size);
    --nl-heading-level-2-font-family: var(--nl-heading-level-4-font-family);
    --nl-heading-level-2-color: var(--nl-heading-level-4-color);
  }

  .wizard-validation-drawer__toggle {
    display: block;
    position: relative;

    &:not(:active):focus-within {
      --nl-number-badge-background-color: var(--basis-focus-background-color);
      --nl-number-badge-border-color: var(--basis-focus-color);
      --nl-number-badge-color: var(--basis-focus-color);
    }
  }

  /**
   * Overrides for .nl-number-badge
   */
  .wizard-validation-drawer__number-badge {
    --nl-number-badge-font-size: var(--basis-text-font-size-sm);
    --nl-number-badge-min-block-size: auto;
    --nl-number-badge-padding-block: var(--basis-space-block-xs);
    --nl-number-badge-padding-inline: var(--basis-space-inline-xs);
    --nl-number-badge-min-inline-size: calc(1lh + var(--nl-number-badge-padding-block) * 2);

    block-size: calc(1lh + var(--nl-number-badge-padding-block) * 2);
    font-size: var(--nl-number-badge-font-size);
    inset-block-start: var(--basis-space-inline-sm);
    inset-inline-start: var(--basis-space-inline-xl);
    position: absolute;
  }
`;
