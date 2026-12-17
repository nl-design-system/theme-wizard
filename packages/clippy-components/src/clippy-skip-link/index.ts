import { safeCustomElement } from '@lib/decorators';
import skipLinkStyles from '@nl-design-system-candidate/skip-link-css/skip-link.css?inline';
import { LitElement, html, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import styles from './styles';

const tag = 'clippy-skip-link';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ClippySkipLink;
  }
}

/**
 * Clippy Skip Link Component
 *
 * By default the skip link is always visible. Set `visible-on-focus` to hide it
 * until it receives keyboard focus, or `visible` to pin it visibly in place.
 *
 * @slot - Link text, eg. "Skip to main content"
 */
@safeCustomElement(tag)
export class ClippySkipLink extends LitElement {
  static override readonly styles = [unsafeCSS(skipLinkStyles), styles];

  @property({ type: String })
  public href = '';

  @property({ type: Boolean })
  public visible = false;

  @property({ attribute: 'visible-on-focus', type: Boolean })
  public visibleOnFocus = false;

  override render() {
    return html`<a
      class=${classMap({
        'nl-skip-link': true,
        'nl-skip-link--visible': this.visible,
        'nl-skip-link--visible-on-focus': this.visibleOnFocus,
      })}
      href=${this.href}
      part="link"
    >
      <slot></slot>
    </a>`;
  }
}
