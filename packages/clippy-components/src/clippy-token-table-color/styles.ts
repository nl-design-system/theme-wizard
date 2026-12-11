import { css } from 'lit';

export default css`
  :host(:not([hidden])) {
    display: block;
  }

  :host {
    --nl-color-sample-block-size: var(--basis-pointer-target-min-block-size, 44px);
    --nl-color-sample-inline-size: 4rem;
    --nl-color-sample-border-radius: var(--basis-border-radius-md);
    --utrecht-table-cell-padding-inline-end: 0.125rem;
    --utrecht-table-cell-padding-inline-start: 0.125rem;
  }

  .clippy-token-table-color__header-cell {
    &[scope='col'],
    &[scope='row'] {
      white-space: nowrap;
    }

    &[scope='col'] {
      --utrecht-table-header-cell-font-weight: var(--basis-text-font-weight-default);

      font-size: var(--basis-text-font-size-sm);
      line-height: var(--basis-text-line-height-sm);
      min-inline-size: 4.5rem;
    }

    &[scope='row'] {
      --_utrecht-table-header-cell-vertical-align: middle;

      min-inline-size: 5rem;
    }
  }

  .clippy-token-table-color__mastheader {
    border-block-end-color: var(--utrecht-table-row-border-block-end-color, transparent);
    border-block-end-style: solid;
    border-block-end-width: var(--utrecht-table-row-border-block-end-width, 0);
    display: block;
    padding-block-end: var(--utrecht-table-cell-padding-block-end, 0);
  }

  .clippy-token-table-color__cell {
    --utrecht-table-row-border-block-end-width: 0px;
  }

  .clippy-token-table-color__button-sample {
    appearance: none;
    background: none;
    border: none;
    border-radius: var(--nl-color-sample-border-radius);
    outline: none;
    padding-block: 0;
    padding-inline: 0;
    position: relative;

    &:hover,
    &:focus-visible {
      outline: var(--nl-color-sample-border-width) solid var(--basis-focus-outline-color);
      outline-offset: var(--nl-color-sample-border-width);
    }

    &:hover {
      cursor: pointer;
    }
  }

  /**
   * Fix for the table overflowing the page
   * 1. The inline size of the element can be computed in isolation, ignoring the child elements
   * 2. This will place the table-container on a new composite layer
   *    so it will not interfere with the rest of the page
   */
  .utrecht-table-container {
    contain: inline-size; /* [1] */
    will-change: transform; /* [2] */
  }
`;
