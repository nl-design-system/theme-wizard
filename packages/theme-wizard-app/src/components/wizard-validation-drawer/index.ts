import { consume } from '@lit/context';
import linkCss from '@nl-design-system-candidate/link-css/link.css?inline';
import numberBadgeCss from '@nl-design-system-candidate/number-badge-css/number-badge.css?inline';
import paragraphCss from '@nl-design-system-candidate/paragraph-css/paragraph.css?inline';
import { type ClippyButton } from '@nl-design-system-community/clippy-components/clippy-button';
import { type ClippyDrawer } from '@nl-design-system-community/clippy-components/clippy-drawer';
import { safeCustomElement } from '@nl-design-system-community/clippy-components/lib/decorators';
import srOnly from '@nl-design-system-community/clippy-components/lib/sr-only';
import '@nl-design-system-community/clippy-components/clippy-button';
import '@nl-design-system-community/clippy-components/clippy-drawer';
import '@nl-design-system-community/clippy-components/clippy-card-issue';
import AccessibleIcon from '@tabler/icons/outline/accessible.svg?raw';
import ChevronDownIcon from '@tabler/icons/outline/chevron-down.svg?raw';
import { html, LitElement, nothing, unsafeCSS } from 'lit';
import { query, state } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { themeContext } from '../../contexts/theme';
import { t } from '../../i18n';
import Theme from '../../lib/Theme';
import styles from './styles';

const tag = 'wizard-validation-drawer';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: WizardValidationDrawer;
  }
}

/**
 * @element wizard-validation-drawer
 */
@safeCustomElement(tag)
export class WizardValidationDrawer extends LitElement {
  static override readonly styles = [
    unsafeCSS(numberBadgeCss),
    unsafeCSS(linkCss),
    unsafeCSS(paragraphCss),
    styles,
    srOnly,
  ];

  @consume({ context: themeContext, subscribe: true })
  @state()
  private readonly theme!: Theme;

  @query('clippy-drawer')
  readonly drawerElement!: ClippyDrawer;

  @query('clippy-button')
  readonly toggleElement!: ClippyButton;

  @state() private isDrawerOpen: boolean = false;

  #openDrawer = () => {
    this.drawerElement?.open();
    this.isDrawerOpen = true;
  };

  #onDrawerClose = () => {
    this.isDrawerOpen = false;
  };

  override firstUpdated() {
    this.drawerElement.addEventListener('close', this.#onDrawerClose);
  }

  override async updated() {
    await this.#linkDrawerToggle();
  }

  // aria-controls IDREFs cannot cross shadow boundaries, so use element reflection
  async #linkDrawerToggle() {
    if (!('ariaControlsElements' in Element.prototype)) {
      return;
    }
    if (!this.toggleElement) {
      return;
    }
    await this.toggleElement.updateComplete;
    const button = this.toggleElement.buttonElement;

    if (button) {
      button.ariaControlsElements = [this.drawerElement];
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.drawerElement.removeEventListener('close', this.#onDrawerClose);
  }

  #renderEmpty() {
    if (!this.theme.modified) {
      return html`
        <clippy-card-issue label="${t('wizard.validationDrawer.noChanges.label')}" purpose="info">
          <p class="nl-paragraph" slot="body">${t('wizard.validationDrawer.noChanges.message')}</p>
        </clippy-card-issue>
      `;
    }

    if (!this.theme.errorCount) {
      return html`<clippy-card-issue label="${t('wizard.validationDrawer.noIssues.label')}" purpose="success">
        <p class="nl-paragraph" slot="body">${t('wizard.validationDrawer.noIssues.message')}</p>
      </clippy-card-issue>`;
    }

    return nothing;
  }

  override render() {
    const groupCount = this.theme.groupedIssues.length;
    const showEmpty = !this.theme.modified || !this.theme.errorCount;
    return html`
      <clippy-button
        icon-only
        class="wizard-validation-drawer__toggle"
        purpose="subtle-inverse"
        .expanded=${this.isDrawerOpen}
        slot="end"
        has-popup="dialog"
        @click=${() => {
          this.#openDrawer();
        }}
      >
        <clippy-icon slot="iconStart">${unsafeSVG(AccessibleIcon)}</clippy-icon>
        ${t('wizard.validationDrawer.toggle')}
        <clippy-icon slot="iconEnd">${unsafeSVG(ChevronDownIcon)}</clippy-icon>
        ${
          this.theme.errorCount
            ? html`<span class="wizard-validation-drawer__number-badge | nl-number-badge" slot="iconEnd">
                <span class="sr-only">(</span>${groupCount}<span class="sr-only">)</span>
              </span>`
            : nothing
        }
      </clippy-button>

      <clippy-drawer
        .title=${t('wizard.validationDrawer.title')}
        actions="none"
        side="inline-end"
        id="wizard-validation-drawer"
      >
        ${
          showEmpty
            ? this.#renderEmpty()
            : html`<wizard-validation-list .groups=${this.theme.groupedIssues}></wizard-validation-list>`
        }
      </clippy-drawer>
    `;
  }
}
