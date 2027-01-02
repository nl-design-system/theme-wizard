import '@nl-design-system-community/clippy-components/clippy-stack';
import '@nl-design-system-community/clippy-components/clippy-story-preview';
import '../wizard-scraper-loader';
import buttonStyles from '@nl-design-system-candidate/button-css/button.css?inline';
import formFieldErrorMessageStyles from '@nl-design-system-candidate/form-field-error-message-css/form-field-error-message.css?inline';
import linkStyles from '@nl-design-system-candidate/link-css/link.css?inline';
import paragraphStyles from '@nl-design-system-candidate/paragraph-css/paragraph.css?inline';
import ArrowRight from '@tabler/icons/outline/arrow-right.svg?raw';
import formFieldStyles from '@utrecht/form-field-css?inline';
import formLabelStyles from '@utrecht/form-label-css?inline';
import textboxStyles from '@utrecht/textbox-css?inline';
import { html, LitElement, nothing, unsafeCSS } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { createActor, type Actor, type SnapshotFrom } from 'xstate';
import { t } from '../../i18n';
import Scraper from '../../lib/Scraper';
import { scraperMachine, type ScraperMachine } from './state-machine';
import styles from './styles';

const tag = 'wizard-scraper';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: WizardScraper;
  }
}

@customElement(tag)
export class WizardScraper extends LitElement {
  static override readonly styles = [
    unsafeCSS(formFieldStyles),
    unsafeCSS(formLabelStyles),
    unsafeCSS(textboxStyles),
    unsafeCSS(paragraphStyles),
    unsafeCSS(linkStyles),
    unsafeCSS(buttonStyles),
    unsafeCSS(formFieldErrorMessageStyles),
    styles,
  ];

  @property() scraperUrl?: string;

  #actor?: Actor<ScraperMachine>;

  @state() private _snapshot?: SnapshotFrom<ScraperMachine>;

  override connectedCallback() {
    super.connectedCallback();

    const scraper = new Scraper(this.scraperUrl);
    this.#actor = createActor(scraperMachine, { input: { scraper } });
    this.#actor.subscribe((snapshot) => {
      this._snapshot = snapshot;

      // Let the host app know that we're done so it can start navigating
      if (snapshot.matches('done')) {
        this.dispatchEvent(
          new CustomEvent('wizard-scraper-done', {
            bubbles: true,
            composed: true,
            detail: { result: snapshot.context.result },
          }),
        );
      }
    });
    this.#actor.start();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#actor?.stop();
  }

  readonly #handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;

    const formData = new FormData(form);
    const urlValue = formData.get('url');

    this.#actor?.send({ type: 'SUBMIT', url: typeof urlValue === 'string' ? urlValue : '' });
  };

  get #timerState() {
    if (!this._snapshot?.matches('loading')) return null;
    const timer = (this._snapshot.value as { loading: { timer: string } }).loading.timer;
    // Keep showing loader2 while waiting for a slow task after the timer is done.
    return timer === 'loader1' ? 'loader1' : 'loader2';
  }

  override render() {
    const snapshot = this._snapshot;
    if (!snapshot) return nothing;

    const isIdle = snapshot.matches('idle');
    const isLoading = snapshot.matches('loading');
    const isError = snapshot.matches('error');

    const submittedUrl = snapshot.context.url;
    const ariaErrorMessage = isError ? 'scraper-error' : nothing;
    const ariaInvalid = isError ? 'true' : nothing;
    const ariaDescribedBy = `${isError ? 'scraper-error ' : ''}scraper-description`;
    const loader1AriaHidden = this.#timerState === 'loader1' ? nothing : 'true';
    const loader2AriaHidden = this.#timerState === 'loader2' ? nothing : 'true';
    const errorMessage = isError
      ? html`
          <div id="scraper-error" role="alert" class="nl-form-field-error-message | wizard-scraper__error">
            <div class="nl-form-field-error-message__content">${snapshot.context.error}</div>
          </div>
        `
      : nothing;

    return html`
      <clippy-story-preview size="lg">
        ${
          isIdle || isError
            ? html`
                <clippy-stack size="3xl">
                  <p class="nl-paragraph nl-paragraph--lead">${t('scraper.intro')}</p>
                  <form @submit=${this.#handleSubmit}>
                    <clippy-stack size="3xl">
                      <div
                        class="utrecht-form-field utrecht-form-field--text ${classMap({
                          'utrecht-form-field--invalid': isError,
                        })}"
                      >
                        <div class="utrecht-form-field__label">
                          <label for="scraper-url" class="utrecht-form-label">${t('scraper.input.label')}</label>
                        </div>
                        <div class="utrecht-form-field__description" id="scraper-description">
                          ${t('scraper.input.description')}
                        </div>
                        ${errorMessage}
                        <div class="utrecht-form-field__input">
                          <input
                            aria-errormessage=${ariaErrorMessage}
                            aria-invalid=${ariaInvalid}
                            class="utrecht-textbox utrecht-textbox--html-input"
                            id="scraper-url"
                            inputmode="url"
                            name="url"
                            type="text"
                            aria-describedby=${ariaDescribedBy}
                            value=${submittedUrl ?? ''}
                          />
                        </div>
                      </div>

                      <button class="nl-button nl-button--primary" type="submit">${t('scraper.submit')}</button>

                      <a class="nl-link wizard-forward-link" href="/wizard">
                        ${t('scraper.proceedWithoutScrape')} ${unsafeSVG(ArrowRight)}
                      </a>
                    </clippy-stack>
                  </form>
                </clippy-stack>
              `
            : nothing
        }
        ${
          isLoading
            ? html`
                <div class="wizard-scraper__loaders">
                  <wizard-scraper-loader
                    aria-hidden=${loader1AriaHidden}
                    class=${classMap({ 'wizard-scraper__loader--active': this.#timerState === 'loader1' })}
                    emoji="🧙"
                    heading=${t('scraper.loaders.loader1.heading')}
                    text=${t('scraper.loaders.loader1.text', { url: submittedUrl })}
                  ></wizard-scraper-loader>
                  <wizard-scraper-loader
                    aria-hidden=${loader2AriaHidden}
                    class=${classMap({ 'wizard-scraper__loader--active': this.#timerState === 'loader2' })}
                    emoji="🎨"
                    heading=${t('scraper.loaders.loader2.heading')}
                    text=${t('scraper.loaders.loader2.text', { url: submittedUrl })}
                  ></wizard-scraper-loader>
                </div>
              `
            : nothing
        }
      </clippy-story-preview>
    `;
  }
}
