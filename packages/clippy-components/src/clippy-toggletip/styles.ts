import { css } from 'lit';

export default css`
  :host {
    --clippy-toggletip-arrow-size: 0.5rem;
    --clippy-toggletip-background-color: var(--basis-color-default-inverse-bg-document);
    --clippy-toggletip-border-radius: var(--basis-border-radius-sm);
    --clippy-toggletip-color: var(--basis-color-default-inverse-color-default);
    --clippy-toggletip-font-size: var(--basis-text-font-size-sm);
    --clippy-toggletip-line-height: var(--basis-text-line-height-sm);
    --clippy-toggletip-max-inline-size: 18rem;
    --clippy-toggletip-offset: var(--clippy-toggletip-arrow-size);
    --clippy-toggletip-padding-block: var(--basis-space-block-sm);
    --clippy-toggletip-padding-inline: var(--basis-space-inline-md);
    --clippy-toggletip-show-delay: 300ms;
    --clippy-toggletip-z-index: 10;

    position: relative;

    &:not([hidden]) {
      display: inline-block;
    }
  }

  .clippy-toggletip {
    display: inline-flex;
    position: relative;
  }

  .clippy-toggletip__trigger {
    display: inline-flex;
  }

  .clippy-toggletip__popup {
    align-items: baseline;
    background-color: var(--clippy-toggletip-background-color);
    border-end-end-radius: var(--clippy-toggletip-border-radius);
    border-end-start-radius: var(--clippy-toggletip-border-radius);
    border-start-end-radius: var(--clippy-toggletip-border-radius);
    border-start-start-radius: var(--clippy-toggletip-border-radius);
    color: var(--clippy-toggletip-color);
    display: flex;
    font-family: var(--basis-text-font-family-default);
    font-size: var(--clippy-toggletip-font-size);
    font-weight: var(--basis-text-font-weight-default);
    gap: var(--basis-space-inline-sm);
    inline-size: max-content;
    isolation: isolate;
    line-height: var(--clippy-toggletip-line-height);
    max-inline-size: var(--clippy-toggletip-max-inline-size);
    opacity: 0%;
    padding-block: var(--clippy-toggletip-padding-block);
    padding-inline: var(--clippy-toggletip-padding-inline);
    position: absolute;
    transition:
      opacity 120ms ease,
      visibility 120ms ease;
    user-select: none;
    visibility: hidden;
    z-index: var(--clippy-toggletip-z-index);
  }

  ::slotted(*) {
    font-family: inherit;
  }

  .clippy-toggletip__popup::before {
    content: '';
    inset: calc(var(--clippy-toggletip-offset) * -1);
    position: absolute;
    z-index: -1;
  }

  .clippy-toggletip__popup::after {
    background-color: inherit;
    block-size: var(--clippy-toggletip-arrow-size);
    border-block-end: none;
    border-block-start: inherit;
    border-inline-end: inherit;
    border-inline-start: none;
    content: '';
    inline-size: var(--clippy-toggletip-arrow-size);
    position: absolute;
    transform: rotate(45deg);
    z-index: -1;
  }

  .clippy-toggletip--block-start .clippy-toggletip__popup {
    inset-block-end: calc(100% + var(--clippy-toggletip-offset));
    inset-inline-start: 50%;
    transform: translate(-50%, 0.25rem);
  }

  .clippy-toggletip--block-start .clippy-toggletip__popup::after {
    inset-block-start: calc(100% - var(--clippy-toggletip-arrow-size) / 2);
    inset-inline-start: calc(50% - var(--clippy-toggletip-arrow-size) / 2);
  }

  .clippy-toggletip--inline-end .clippy-toggletip__popup {
    inset-block-start: 50%;
    inset-inline-start: calc(100% + var(--clippy-toggletip-offset));
    transform: translate(-0.25rem, -50%);
  }

  .clippy-toggletip--inline-end .clippy-toggletip__popup::after {
    inset-block-start: calc(50% - var(--clippy-toggletip-arrow-size) / 2);
    inset-inline-start: calc(var(--clippy-toggletip-arrow-size) / -2);
    transform: rotate(-135deg);
  }

  .clippy-toggletip--block-end .clippy-toggletip__popup {
    inset-block-start: calc(100% + var(--clippy-toggletip-offset));
    inset-inline-start: 50%;
    transform: translate(-50%, -0.25rem);
  }

  .clippy-toggletip--block-end .clippy-toggletip__popup::after {
    inset-block-start: calc(var(--clippy-toggletip-arrow-size) / -2);
    inset-inline-start: calc(50% - var(--clippy-toggletip-arrow-size) / 2);
    transform: rotate(225deg);
  }

  .clippy-toggletip--inline-start .clippy-toggletip__popup {
    inset-block-start: 50%;
    inset-inline-end: calc(100% + var(--clippy-toggletip-offset));
    transform: translate(0.25rem, -50%);
  }

  .clippy-toggletip--inline-start .clippy-toggletip__popup::after {
    inset-block-start: calc(50% - var(--clippy-toggletip-arrow-size) / 2);
    inset-inline-end: calc(var(--clippy-toggletip-arrow-size) / -2);
    transform: rotate(45deg);
  }

  @supports (anchor-name: --clippy-toggletip-trigger) {
    .clippy-toggletip__trigger {
      anchor-name: --clippy-toggletip-trigger;
    }

    .clippy-toggletip .clippy-toggletip__popup {
      container-type: anchored;
      inset: auto;
      margin-block: calc(var(--clippy-toggletip-offset) - 0.25rem);
      margin-inline: calc(var(--clippy-toggletip-offset) - 0.25rem);
      position: fixed;
      position-anchor: --clippy-toggletip-trigger;
      transform: none;
    }

    .clippy-toggletip--block-start .clippy-toggletip__popup {
      position-area: block-start;
      position-try-fallbacks: flip-block;
    }

    .clippy-toggletip--inline-end .clippy-toggletip__popup {
      position-area: inline-end;
      position-try-fallbacks: flip-inline;
    }

    .clippy-toggletip--block-end .clippy-toggletip__popup {
      position-area: block-end;
      position-try-fallbacks: flip-block;
    }

    .clippy-toggletip--inline-start .clippy-toggletip__popup {
      position-area: inline-start;
      position-try-fallbacks: flip-inline;
    }

    @container anchored(fallback: flip-block) {
      .clippy-toggletip--block-start .clippy-toggletip__popup::after {
        inset-block-start: calc(var(--clippy-toggletip-arrow-size) / -2);
        transform: rotate(225deg);
      }

      .clippy-toggletip--block-end .clippy-toggletip__popup::after {
        inset-block-start: calc(100% - var(--clippy-toggletip-arrow-size) / 2);
        transform: rotate(45deg);
      }
    }

    @container anchored(fallback: flip-inline) {
      .clippy-toggletip--inline-end .clippy-toggletip__popup::after {
        inset-inline-end: calc(var(--clippy-toggletip-arrow-size) / -2);
        inset-inline-start: auto;
        transform: rotate(45deg);
      }

      .clippy-toggletip--inline-start .clippy-toggletip__popup::after {
        inset-inline-end: auto;
        inset-inline-start: calc(var(--clippy-toggletip-arrow-size) / -2);
        transform: rotate(-135deg);
      }
    }
  }

  :host(:is(:hover, :focus-within)) .clippy-toggletip:not(.clippy-toggletip--dismissed) .clippy-toggletip__popup {
    opacity: 100%;
    transition-delay: var(--clippy-toggletip-show-delay);
    visibility: visible;
  }

  :host(:focus-within) .clippy-toggletip:not(.clippy-toggletip--dismissed) .clippy-toggletip__popup {
    transition-delay: 0ms;
  }

  @media (forced-colors: active) {
    .clippy-toggletip__popup {
      outline: 1px solid CanvasText;
    }
  }
`;
