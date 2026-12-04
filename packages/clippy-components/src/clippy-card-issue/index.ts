import { safeCustomElement } from '@lib/decorators';
import { ClippyCard } from '@src/clippy-card';
import '@src/clippy-heading';
import AlertCircleIcon from '@tabler/icons/outline/alert-circle.svg?raw';
import AlertTriangleIcon from '@tabler/icons/outline/alert-triangle.svg?raw';
import CircleCheckIcon from '@tabler/icons/outline/circle-check.svg?raw';
import InfoCircleIcon from '@tabler/icons/outline/info-circle.svg?raw';
import { html } from 'lit';
import { property } from 'lit/decorators.js';
import './../clippy-icon';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import type { Purpose } from './types';
import styles from './styles';

const tag = 'clippy-card-issue';

const purposeIcons: Record<Purpose, string> = {
  error: AlertCircleIcon,
  info: InfoCircleIcon,
  success: CircleCheckIcon,
  warning: AlertTriangleIcon,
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
 * @property {Purpose} purpose - Purpose of the issue, `"info"` by default; reflected on the element for styling
 * @property {string} title - Issue title, rendered as a `clippy-heading` fallback inside the header slot
 * @property {number} headingLevel - Heading level of the `title` fallback, `2` by default
 *
 * @slot header - Card heading region; when filled, it overrides the `title`/`headingLevel` fallback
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

  /** Purpose is reflected on the element for styling purposes */
  @property({ reflect: true }) purpose: Purpose = 'info';
  @property({ type: String }) override title = '';
  @property({ type: Number }) headingLevel = 2;

  /** This card has no pre-header region */
  protected override renderPreHeader() {
    return html``;
  }

  /**
   * Header with a purpose icon — the icon renders after the slotted header content in source
   * order, so assistive technology reads the heading text first.
   */
  protected override renderHeader() {
    return html`<div class="clippy-card-issue__header | clippy-card__header" part="header">
      <slot name="header">
        <clippy-heading class="clippy-card-issue__title" level=${this.headingLevel}>${this.title}</clippy-heading>
      </slot>
      <clippy-icon class="clippy-card-issue__purpose-icon">${unsafeSVG(purposeIcons[this.purpose])}</clippy-icon>
    </div>`;
  }
}
