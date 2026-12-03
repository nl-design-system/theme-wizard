import { css } from 'lit';

export default css`
  /*
   * Severity hooks — each severity gets its own design-token surface here.
   * Custom properties per severity are added on top of the clippy-card tokens.
   */

  :host([severity='info']) {
    /* info severity tokens */
  }

  :host([severity='negative']) {
    /* negative severity tokens */
  }

  :host([severity='positive']) {
    /* positive severity tokens */
  }

  :host([severity='warning']) {
    /* warning severity tokens */
  }
`;
