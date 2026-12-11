import { safeCustomElement } from '@lib/decorators';
import { ClippyCardAsLink } from '@src/clippy-card-as-link';
import styles from './styles';

const tag = 'clippy-card-component';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ClippyCardComponent;
  }
}

/**
 * A `clippy-card-as-link` representing a single component, e.g. in a list of available components.
 * Barebones for now — to be developed further.
 *
 * @slot link - The item's link — a direct-child `<a href>`; its text content is the accessible name
 * @slot pre-header - Content above the header, e.g. a status or category label
 * @slot header - Item heading region
 * @slot body - Main item content
 * @slot footer - Footer content, e.g. actions or metadata
 */
@safeCustomElement(tag)
export class ClippyCardComponent extends ClippyCardAsLink {
  static override readonly styles = [...ClippyCardAsLink.styles, styles];
}
