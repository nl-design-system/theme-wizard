import { safeCustomElement } from '@lib/decorators';
import { ClippyCard } from '@src/clippy-card';
import AlertCircleIcon from '@tabler/icons/outline/alert-circle.svg?raw';
import AlertTriangleIcon from '@tabler/icons/outline/alert-triangle.svg?raw';
import InfoCircleIcon from '@tabler/icons/outline/info-circle.svg?raw';
import { html } from 'lit';
import { property } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import './../clippy-icon';
import type { Severity } from './types';
import styles from './styles';

const tag = 'clippy-card-issue';

const severityIcons: Record<Severity, string> = {
  info: InfoCircleIcon,
  negative: AlertTriangleIcon,
  positive: InfoCircleIcon,
  warning: AlertCircleIcon,
};

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ClippyCardIssue;
  }
}

/**
 * Card for displaying an issue. Extends `clippy-card` for its card chrome (background, border,
 * design-token surface) and its `header`/`body`/`footer` slots. The `pre-header` region is
 * omitted — an issue card has no use for it.
 *
 * @property {Severity} severity - Severity of the issue, `"info"` by default; reflected on the element for styling
 *
 * @slot header - Card heading region
 * @slot body - Main card content
 * @slot footer - Footer content, e.g. actions or metadata
 *
 * @csspart header - Styling hook for the header element
 * @csspart body - Styling hook for the body element
 * @csspart footer - Styling hook for the footer element
 */
@safeCustomElement(tag)
export class ClippyCardIssue extends ClippyCard {
  static override readonly styles = [...ClippyCard.styles, styles];

  /** Severity is reflected on the element for styling purposes */
  @property({ reflect: true }) severity: Severity = 'info';

  /** This card has no pre-header region */
  protected override renderPreHeader() {
    return html``;
  }

  /**
   * Header with a severity icon — the icon renders after the slotted header content in source
   * order, so assistive technology reads the heading text first.
   */
  protected override renderHeader() {
    return html`<div class="clippy-card__header" part="header" ?hidden=${!this.hasHeader}>
      <slot name="header" @slotchange=${this.onHeaderSlotChange}></slot>
      <clippy-icon class="clippy-card-issue__severity-icon">${unsafeSVG(severityIcons[this.severity])}</clippy-icon>
    </div>`;
  }
}
