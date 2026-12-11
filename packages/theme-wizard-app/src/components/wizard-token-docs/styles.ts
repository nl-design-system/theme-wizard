import { css } from 'lit';

export default css`
  :host(:not([hidden])) {
    display: contents;
  }

  .wizard-token-docs__markdown {
    > * + * {
      margin-block-start: var(--basis-space-row-lg);
    }
  }

  p {
    box-sizing: border-box;
    color: var(--nl-paragraph-color, inherit);
    font-family: var(--nl-paragraph-font-family, inherit);
    font-size: var(--nl-paragraph-font-size, inherit);
    font-weight: var(--nl-paragraph-font-weight, inherit);
    line-height: var(--nl-paragraph-line-height, inherit);
    margin-block-end: var(--nl-paragraph-margin-block-end, revert);
    margin-block-start: var(--nl-paragraph-margin-block-start, revert);
  }
`;
