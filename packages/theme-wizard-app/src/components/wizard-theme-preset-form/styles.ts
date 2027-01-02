import { css } from 'lit';

export default css`
  :host(:not([hidden])) {
    display: block;
  }

  .wizard-theme-preset-form__summary {
    margin-block-start: var(--basis-space-block-2xl);
  }
`;
