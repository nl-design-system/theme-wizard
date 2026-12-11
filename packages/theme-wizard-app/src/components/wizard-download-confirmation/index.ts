import '@nl-design-system-community/clippy-components/clippy-modal';
import paragraphCss from '@nl-design-system-candidate/paragraph-css/paragraph.css?inline';
import { ClippyModal } from '@nl-design-system-community/clippy-components/clippy-modal';
import { LitElement, html, unsafeCSS } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import type { ValidationIssueGroup } from '../../lib/ValidationIssue';
import { t } from '../../i18n';
import styles from './styles';

const tag = 'wizard-download-confirmation';
const ariaDescribedby = 'wizard-download-confirmation-description';

@customElement(tag)
export class WizardDownloadConfirmation extends LitElement {
  @property({ attribute: 'issues' })
  issues: ValidationIssueGroup[] = [];

  @query('clippy-modal')
  private readonly modalDialog!: ClippyModal;

  static override readonly styles = [unsafeCSS(paragraphCss), styles];

  open() {
    this.modalDialog?.open();
  }

  close(value?: string) {
    this.modalDialog?.close(value);
  }

  get returnValue(): string {
    return this.modalDialog?.returnValue ?? '';
  }

  override render() {
    return html`
      <clippy-modal
        .title=${t('tokenDownloadDialog.title')}
        actions="both"
        .confirmLabel=${t('tokenDownloadDialog.downloadAnyway')}
        .cancelLabel=${t('tokenDownloadDialog.cancel')}
        aria-describedby=${ariaDescribedby}
      >
        <clippy-stack size="xl">
          <p class="nl-paragraph" id=${ariaDescribedby}>${t('tokenDownloadDialog.body')}</p>
          <wizard-validation-list .groups=${this.issues}></wizard-validation-list>
        </clippy-stack>
      </clippy-modal>
    `;
  }
}
