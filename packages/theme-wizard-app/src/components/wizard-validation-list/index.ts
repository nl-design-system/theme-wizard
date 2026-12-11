import { safeCustomElement } from '@nl-design-system-community/clippy-components/lib/decorators';
import '@nl-design-system-community/clippy-components/clippy-stack';
import '@nl-design-system-community/clippy-components/clippy-card-issue';
import '../wizard-validation-message';
import { html, LitElement, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { t } from '../../i18n';
import { type ValidationIssueGroup } from '../../lib/ValidationIssue';
import styles from './styles';

const tag = 'wizard-validation-list';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: WizardValidationList;
  }
}

/**
 * Renders validation issue groups grouped by error code as a list of issue cards.
 *
 * @element wizard-validation-list
 */
@safeCustomElement(tag)
export class WizardValidationList extends LitElement {
  static override readonly styles = [styles];

  @property({ attribute: false })
  groups: ValidationIssueGroup[] = [];

  override render() {
    const groupsByCode = Object.groupBy(this.groups, ({ code }) => code);

    return html`
      <clippy-stack size="4xl">
        ${Object.entries(groupsByCode).map(([errorCode, groups]) => {
          if (!groups || groups.length === 0) return nothing;

          return html`
            <clippy-card-issue label="${t(`validation.error.${errorCode}.label`)} (${groups.length})" purpose="error">
              <clippy-stack size="4xl" slot="body">
                ${groups.map((group) => {
                  if (group.issues.length === 1) {
                    return html`<wizard-validation-message .issue=${group.issues[0]}></wizard-validation-message>`;
                  }

                  // The representative is already rendered above the details, so only the
                  // remaining issues are listed (and counted) inside the details section
                  const affectedIssues = group.issues.filter((issue) => issue !== group.representative);

                  return html`
                    <clippy-stack size="md">
                      <wizard-validation-message .issue=${group.representative}></wizard-validation-message>
                      <details>
                        <summary>${t('validation.group.affectedTokens', { count: affectedIssues.length })}</summary>
                        <clippy-stack class="wizard-validation-list__details" size="xl">
                          ${affectedIssues.map(
                            (issue) => html`<wizard-validation-message .issue=${issue}></wizard-validation-message>`,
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
    `;
  }
}
