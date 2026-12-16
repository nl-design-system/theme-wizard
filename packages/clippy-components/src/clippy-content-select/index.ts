import { arrayFromTokenList } from '@src/lib/converters';
import { safeCustomElement } from '@src/lib/decorators';
import { FormElement } from '@src/lib/FormElement';
import { getPopulatedSlots } from '@src/lib/slot';
import ChevronLeftIcon from '@tabler/icons/outline/chevron-left.svg?raw';
import ChevronRightIcon from '@tabler/icons/outline/chevron-right.svg?raw';
import formLabelStyles from '@utrecht/form-label-css?inline';
import selectStyles from '@utrecht/select-css?inline';
import { html, nothing, type PropertyValues, unsafeCSS } from 'lit';
import { property, query, queryAll } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import '../clippy-button';
import '../clippy-icon';
import '../clippy-html-image';
import { map } from 'lit/directives/map.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import type { ClippyButton } from '../clippy-button';
import srOnly from '../lib/sr-only';
import styles from './styles';
import { Option } from './types';

const tag = 'clippy-content-select';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ClippyContentSelect;
  }
}

/**
 * Clippy Content Select Component
 *
 * @cssprop --clippy-content-select-preview-space-block - Block space for the preview
 * @cssprop --clippy-content-select-preview-space-inline - Inline space for the preview
 * @cssprop --clippy-content-select-lg-preview-space-block - Block space for the preview when there is more space
 * @cssprop --clippy-content-select-lg-preview-space-inline - Inline space for the preview when there is more space
 */
@safeCustomElement(tag)
export class ClippyContentSelect<T extends Option = Option> extends FormElement<T['value']> {
  static override readonly styles = [unsafeCSS(selectStyles), unsafeCSS(formLabelStyles), styles, srOnly];

  #options: Map<T['label'], T> = new Map();

  @query('select')
  selectElement?: HTMLSelectElement;

  @queryAll('clippy-button')
  controlButtons!: NodeListOf<ClippyButton>;

  @property({ converter: arrayFromTokenList })
  set options(options: T[] | string[]) {
    this.#options = new Map(
      options.map((option) =>
        typeof option === 'string'
          ? [option, { label: option, value: option } as T] // Note this means that subclassing with a different T means overriding this function as well
          : [option.label, option],
      ),
    );
  }

  get options(): T[] {
    return [...this.#options.values()];
  }

  @property()
  override set value(value: T['value'] | null) {
    super.value = value;
  }

  override get value(): T['value'] | null {
    return super.value;
  }

  get #id() {
    return `${tag}-${this.name}`;
  }

  get #previewID() {
    return `${this.#id}-preview`;
  }

  @property({ attribute: 'label-previous', type: String }) labelPrevious: string = 'Vorige';
  @property({ attribute: 'label-next', type: String }) labelNext: string = 'Volgende';

  emit(type: 'blur' | 'change' | 'focus' | 'input') {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }

  #handleSelectChange() {
    if (this.selectElement) {
      const selectedValue = this.selectElement.value;
      const option = this.getOptionForValue(selectedValue as T['value']);
      if (option && this.value !== option.value) {
        this.value = option.value;
        this.emit('change');
        this.emit('input');
      } else if (!option && this.value !== null) {
        this.value = null;
        this.emit('change');
        this.emit('input');
      }
    }
  }

  #handleSelectBlur() {
    this.emit('blur');
  }

  #handleSelectFocus() {
    this.emit('focus');
  }

  override async updated(changedProperties: PropertyValues) {
    super.updated(changedProperties);
    await this.#linkControlButtons();
  }

  // aria-controls IDREFs cannot cross shadow boundaries, so use element reflection
  async #linkControlButtons() {
    if (!('ariaControlsElements' in Element.prototype)) {
      return;
    }
    if (!this.selectElement) {
      return;
    }
    for (const controlButton of this.controlButtons) {
      await controlButton.updateComplete;
      if (controlButton.buttonElement) {
        controlButton.buttonElement.ariaControlsElements = [this.selectElement];
      }
    }
  }

  #getCurrentIndex(): number {
    if (!this.selectElement) return -1;
    const currentValue = this.selectElement.value as T['value'];
    const optionsArray = this.options;
    return optionsArray.findIndex((option) => String(option.value) === currentValue);
  }

  #selectPrev() {
    const optionsArray = this.options;
    if (optionsArray.length === 0 || !this.selectElement) return;
    const currentIndex = this.#getCurrentIndex();
    const newIndex = currentIndex <= 0 ? optionsArray.length - 1 : currentIndex - 1;
    this.selectElement.value = String(optionsArray[newIndex].value);
    this.selectElement.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #selectNext() {
    const optionsArray = this.options;
    if (optionsArray.length === 0 || !this.selectElement) return;
    const currentIndex = this.#getCurrentIndex();
    const newIndex = currentIndex >= optionsArray.length - 1 ? 0 : currentIndex + 1;
    this.selectElement.value = String(optionsArray[newIndex].value);
    this.selectElement.dispatchEvent(new Event('change', { bubbles: true }));
  }

  getOptionForValue(value: T['value'] | null): T | undefined {
    for (const option of this.#options.values()) {
      if (option.value === value) {
        return option;
      }
    }
    return undefined;
  }

  override render() {
    const populatedSlots = getPopulatedSlots(this);

    const labelClasses = {
      'clippy-content-select__label': true,
      'sr-only': !populatedSlots['label'], // If there is no slotted label, the label is only for screen readers, otherwise it's expected that the slotted content provides the label.
      'utrecht-form-label': true,
    };
    return html`
      <label for="${this.#id}" class=${classMap(labelClasses)}>
        <slot name="label">${this.hiddenLabel || this.name}</slot>
      </label>
      <div class="clippy-content-select__body">
        <div class="clippy-content-select__wrap-controls">
          <select
            id=${this.#id}
            name=${this.name}
            aria-controls=${this.#previewID}
            class="clippy-content-select__select | utrecht-select utrecht-select--html-select"
            disabled=${this.disabled || nothing}
            @change=${this.#handleSelectChange}
            @blur=${this.#handleSelectBlur}
            @focus=${this.#handleSelectFocus}
          >
            ${map(
              this.#options.values(),
              (option) =>
                html`<option value=${option.value} ?selected=${option.value === this.value}>${option.label}</option>`,
            )}
          </select>

          <clippy-button
            class="clippy-content-select__control-button clippy-content-select__control-button-previous"
            purpose="secondary"
            icon-only
            @click=${this.#selectPrev}
          >
            <clippy-icon slot="iconStart">${unsafeSVG(ChevronLeftIcon)}</clippy-icon>
            ${this.labelPrevious}
          </clippy-button>

          <clippy-button
            class="clippy-content-select__control-button clippy-content-select__control-button-next"
            purpose="secondary"
            icon-only
            @click=${this.#selectNext}
          >
            <clippy-icon slot="iconEnd">${unsafeSVG(ChevronRightIcon)}</clippy-icon>
            ${this.labelNext}
          </clippy-button>
        </div>

        <div id=${this.#previewID} class="clippy-content-select__preview">
          <clippy-html-image>
            <slot></slot>
          </clippy-html-image>
        </div>
      </div>
    `;
  }
}
