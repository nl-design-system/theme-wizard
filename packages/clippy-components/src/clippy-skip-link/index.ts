import { safeCustomElement } from '@lib/decorators';
import { LitElement, html } from 'lit';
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
  static override readonly styles = [styles];

  @property({ type: String })
  public href = '';

  override render() {
    return html`<a class="clippy-skip-link" href=${this.href} part="link"><slot></slot></a>`;
  }
}
