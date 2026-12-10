import { css } from 'lit';

export default css`
  :host(:not([hidden])) {
    display: contents;
  }

  .wizard-validation-list__details {
    margin-block-start: var(--basis-space-block-xl);
    margin-inline-start: var(--basis-space-inline-2xl);
  }
`;
