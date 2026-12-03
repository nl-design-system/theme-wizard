import { css } from 'lit';

export default css`
  :host {
    --clippy-card-issue-padding-inline: var(--basis-space-inline-xl);
    --clippy-card-issue-padding-block: var(--basis-space-block-xl);
    --clippy-card-issue-box-shadow: var(--basis-box-shadow-sm);

    /* Card overrides */
    --clippy-card-header-column-gap: var(--basis-space-column-md);
    --clippy-card-border-color: var(--basis-color-default-border-subtle);
    --clippy-card-border-radius: var(--basis-border-radius-md);
    --clippy-card-header-padding-block-start: var(--clippy-card-issue-padding-block);
    --clippy-card-header-padding-block-end: var(--clippy-card-issue-padding-block);
    --clippy-card-header-padding-inline-start: var(--clippy-card-issue-padding-inline);
    --clippy-card-header-padding-inline-end: var(--clippy-card-issue-padding-inline);
    --clippy-card-body-padding-block-start: var(--clippy-card-issue-padding-block);
    --clippy-card-body-padding-block-end: var(--clippy-card-issue-padding-block);
    --clippy-card-body-padding-inline-start: var(--clippy-card-issue-padding-inline);
    --clippy-card-body-padding-inline-end: var(--clippy-card-issue-padding-inline);
    --clippy-card-footer-padding-block-start: var(--basis-space-block-md);
    --clippy-card-footer-padding-block-end: var(--basis-space-block-3xl);
    --clippy-card-footer-padding-inline-start: var(--clippy-card-issue-padding-inline);
    --clippy-card-footer-padding-inline-end: var(--clippy-card-issue-padding-inline);

    box-shadow: var(--clippy-card-issue-box-shadow);
    overflow: hidden;
  }

  ::slotted([slot='header']:is(h1, h2, h3, h4, h5, h6)),
  .clippy-card-issue__title::part(heading) {
    color: var(--nl-heading-level-5-color, inherit);
    font-family: var(--nl-heading-level-5-font-family);
    font-size: var(--nl-heading-level-5-font-size, revert);
    font-weight: var(--nl-heading-level-5-font-weight, bold);
    line-height: var(--nl-heading-level-5-line-height);
    margin-block-end: var(--nl-heading-level-5-margin-block-end, revert);
    margin-block-start: var(--nl-heading-level-5-margin-block-start, revert);
  }

  /*
   * Purpose hooks — each purpose gets its own design-token surface here.
   * Custom properties per purpose are added on top of the clippy-card tokens.
   * (The basis color tokens are still named negative/positive — there are no error/success variants.)
   */
  :host([purpose='info']) {
    --clippy-card-issue-icon-color: var(--basis-color-info-color-default);
    --clippy-card-issue-header-border-color: var(--basis-color-info-border-subtle);
    --clippy-card-issue-header-background-color: var(--basis-color-info-bg-default);
  }

  :host([purpose='error']) {
    --clippy-card-issue-icon-color: var(--basis-color-negative-color-default);
    --clippy-card-issue-header-border-color: var(--basis-color-negative-border-subtle);
    --clippy-card-issue-header-background-color: var(--basis-color-negative-bg-default);
  }

  :host([purpose='success']) {
    --clippy-card-issue-icon-color: var(--basis-color-positive-color-default);
    --clippy-card-issue-header-border-color: var(--basis-color-positive-border-subtle);
    --clippy-card-issue-header-background-color: var(--basis-color-positive-bg-default);
  }

  :host([purpose='warning']) {
    --clippy-card-issue-icon-color: var(--basis-color-warning-color-default);
    --clippy-card-issue-header-border-color: var(--basis-color-warning-border-subtle);
    --clippy-card-issue-header-background-color: var(--basis-color-warning-bg-default);
  }

  .clippy-card-issue__header {
    align-items: center;
    background-color: var(--clippy-card-issue-header-background-color);
    border-block-end-style: solid;
    border-block-end-width: var(--basis-border-width-sm);
    border-color: var(--clippy-card-issue-header-border-color);
    flex-wrap: nowrap;
  }

  .clippy-card-issue__purpose-icon {
    --clippy-icon-size: var(--basis-size-xs);
    --clippy-icon-color: var(--clippy-card-issue-icon-color);

    flex-shrink: 0;
    order: -1;

    > svg {
      display: block;
    }
  }
`;
