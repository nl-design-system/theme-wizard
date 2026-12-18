import { ContextConsumer } from '@lit/context';
import { themeContext } from '@nl-design-system-community/theme-wizard-app';
import { html, LitElement } from 'lit';

const tag = 'theme-viewer-css-download';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ThemeViewerCssDownload;
  }
}

// Download link for the CSS of the selected theme, updated when the theme changes
export class ThemeViewerCssDownload extends LitElement {
  readonly #theme = new ContextConsumer(this, { context: themeContext, subscribe: true });

  override render() {
    return html`
      <wizard-download-link filename="tokens.css" content-type="text/css" .content=${this.#theme.value?.css ?? ''}>
        <slot></slot>
      </wizard-download-link>
    `;
  }
}

customElements.define(tag, ThemeViewerCssDownload);
