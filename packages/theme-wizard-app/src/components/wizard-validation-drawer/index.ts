import { consume } from '@lit/context';
import linkCss from '@nl-design-system-candidate/link-css/link.css?inline';
import paragraphCss from '@nl-design-system-candidate/paragraph-css/paragraph.css?inline';
import { type ClippyDrawer } from '@nl-design-system-community/clippy-components/clippy-drawer';
import { safeCustomElement } from '@nl-design-system-community/clippy-components/lib/decorators';
import AccessibleIcon from '@tabler/icons/outline/accessible.svg?raw';
import '@nl-design-system-community/clippy-components/clippy-button';
import '@nl-design-system-community/clippy-components/clippy-stack';
import '@nl-design-system-community/clippy-components/clippy-drawer';
import '@nl-design-system-community/clippy-components/clippy-card-issue';
import '../wizard-validation-message';
import ChevronDownIcon from '@tabler/icons/outline/chevron-down.svg?raw';
import { html, LitElement, nothing, unsafeCSS } from 'lit';
import { query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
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
  static override readonly styles = [styles, unsafeCSS(linkCss), unsafeCSS(paragraphCss)];

  @consume({ context: themeContext, subscribe: true })
  @state()
  private readonly theme!: Theme;

  @query('clippy-drawer')
  readonly drawerElement!: ClippyDrawer;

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
    const groupsByCode = Object.groupBy(this.theme.groupedIssues, ({ code }) => code);
    const groupCount = this.theme.groupedIssues.length;
    const showEmpty = !this.theme.modified || !this.theme.errorCount;
    return html`
      <clippy-button
        icon-only
        class=${classMap({
          'wizard-validation-drawer__toggle': true,
          'wizard-validation-drawer__toggle--has-notification': this.theme.errorCount,
        })}
        purpose="subtle-inverse"
        .expanded=${this.isDrawerOpen}
        slot="end"
        controls="clippy-mobile-menu-drawer"
        @click=${() => {
          this.#openDrawer();
        }}
      >
        <clippy-icon slot="iconStart">${unsafeSVG(AccessibleIcon)}</clippy-icon>
        ${t('wizard.validationDrawer.toggle', { count: groupCount })}
        <clippy-icon slot="iconEnd">${unsafeSVG(ChevronDownIcon)}</clippy-icon>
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
            : html`
                <clippy-stack size="4xl">
                  ${Object.entries(groupsByCode).map(([errorCode, groups]) => {
                    if (!groups || groups.length === 0) return nothing;

                    return html`
                      <clippy-card-issue
                        label="${t(`validation.error.${errorCode}.label`)} (${groups.length})"
                        purpose="error"
                      >
                        <clippy-stack size="4xl" slot="body">
                          ${groups.map((group) => {
                            if (group.issues.length === 1) {
                              return html`<wizard-validation-message
                                .issue=${group.issues[0]}
                              ></wizard-validation-message>`;
                            }

                            // The representative is already rendered above the details, so only the
                            // remaining issues are listed (and counted) inside the details section
                            const affectedIssues = group.issues.filter((issue) => issue !== group.representative);

                            return html`
                              <clippy-stack size="md">
                                <wizard-validation-message .issue=${group.representative}></wizard-validation-message>
                                <details>
                                  <summary>
                                    ${t('validation.group.affectedTokens', { count: affectedIssues.length })}
                                  </summary>
                                  <clippy-stack class="wizard-validation-drawer__details" size="xl">
                                    ${affectedIssues.map(
                                      (issue) =>
                                        html`<wizard-validation-message .issue=${issue}></wizard-validation-message>`,
                                    )}
                                  </clippy-stack>
                                </details>
                              </clippy-stack>
                            `;
                          })}
                        </clippy-stack>
                      </clippy-card-issue>
                    `;
                  })}
                </clippy-stack>
              `
        }
      </clippy-drawer>
    `;
  }
}
