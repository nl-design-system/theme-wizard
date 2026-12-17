import { safeCustomElement } from '@lib/decorators';
import skipLinkStyles from '@nl-design-system-candidate/skip-link-css/skip-link.css?inline';
import { LitElement, html, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import styles from './styles';

const tag = 'clippy-skip-link';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ClippySkipLink;
  }
}

/**
 * Clippy Skip Link Component
 * @slot - Link text, eg. "Skip to main content
 */
@safeCustomElement(tag)
export class ClippySkipLink extends LitElement {
  static override readonly styles = [unsafeCSS(skipLinkStyles), styles];

  @property({ type: String })
  public href = '';

  override render() {
    return html`<a class="nl-skip-link" href=${this.href} part="link">
      <slot></slot>
    </a>`;
  }
}
