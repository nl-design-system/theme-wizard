import { safeCustomElement } from '@lib/decorators';
import { LitElement, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import './../clippy-button';
import styles from './styles';

const tag = 'clippy-toggletip';

type Position = 'block-start' | 'inline-end' | 'block-end' | 'inline-start';

const validPositions = new Set<Position>(['block-start', 'inline-end', 'block-end', 'inline-start']);

const fromAttribute = (value: string | null): Position => {
  if (value === null) {
    return 'block-start';
  }

  if (validPositions.has(value as Position)) {
    return value as Position;
  }

  console.warn(`Invalid position "${value}". Using default "block-start".`);
  return 'block-start';
};

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ClippyToggletip;
  }
}

/**
 * Shows a tooltip on hover (after a delay) or focus of the slotted trigger.
 *
 * @slot - The trigger element, e.g. a `clippy-button`.
 * @slot content - The tooltip content. When the trigger is a `clippy-button`, its `describedBy` is set to this content.
 * @cssprop --clippy-toggletip-show-delay - Delay before the tooltip shows on hover
 */
@safeCustomElement(tag)
export class ClippyToggletip extends LitElement {
  /** @deprecated Use the `content` slot instead. */
  @property({ type: String }) text = '';

  @property({
    converter: { fromAttribute },
    type: String,
  })
  position: Position = 'block-start';

  @state() private dismissed = false;

  #hovered = false;
  #focused = false;
  #describedTrigger?: HTMLElementTagNameMap['clippy-button'];

  static override readonly styles = [styles];

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.#handlePointerEnter);
    this.addEventListener('pointerleave', this.#handlePointerLeave);
    this.addEventListener('focusin', this.#handleFocusIn);
    this.addEventListener('focusout', this.#handleFocusOut);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('pointerenter', this.#handlePointerEnter);
    this.removeEventListener('pointerleave', this.#handlePointerLeave);
    this.removeEventListener('focusin', this.#handleFocusIn);
    this.removeEventListener('focusout', this.#handleFocusOut);
    document.removeEventListener('keydown', this.#handleKeyDown);
  }

  readonly #handlePointerEnter = () => {
    this.#hovered = true;
    this.#open();
  };

  readonly #handlePointerLeave = () => {
    this.#hovered = false;
    this.#close();
  };

  readonly #handleFocusIn = () => {
    if (!this.#focused) {
      this.#focused = true;
      this.#open();
    }
  };

  readonly #handleFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.shadowRoot?.contains(next))) {
      return;
    }
    this.#focused = false;
    this.#close();
  };

  readonly #handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      this.dismissed = true;
    }
  };

  #open() {
    this.dismissed = false;
    document.addEventListener('keydown', this.#handleKeyDown);
  }

  #close() {
    if (!this.#hovered && !this.#focused) {
      document.removeEventListener('keydown', this.#handleKeyDown);
    }
  }

  readonly #linkDescription = () => {
    const trigger = this.shadowRoot
      ?.querySelector<HTMLSlotElement>('slot:not([name])')
      ?.assignedElements()
      .find((element): element is HTMLElementTagNameMap['clippy-button'] => element.localName === 'clippy-button');
    const content = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="content"]')?.assignedElements() ?? [];

    const previous = this.#describedTrigger;
    this.#describedTrigger = content.length > 0 ? trigger : undefined;
    if (previous && previous !== this.#describedTrigger) {
      previous.describedBy = undefined;
    }
    if (this.#describedTrigger) {
      this.#describedTrigger.describedBy = content;
    }
  };

  override render() {
    return html`
      <span
        class=${classMap({
          [`clippy-toggletip--${this.position}`]: true,
          'clippy-toggletip': true,
          'clippy-toggletip--dismissed': this.dismissed,
        })}
      >
        <span class="clippy-toggletip__trigger">
          <slot @slotchange=${this.#linkDescription}></slot>
        </span>
        <span class="clippy-toggletip__popup" role="tooltip">
          <slot name="content" @slotchange=${this.#linkDescription}>${this.text || nothing}</slot>
        </span>
      </span>
    `;
  }
}
