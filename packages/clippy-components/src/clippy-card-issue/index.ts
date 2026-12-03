import { safeCustomElement } from '@lib/decorators';
import { ClippyCard } from '@src/clippy-card';
import { property } from 'lit/decorators.js';
import type { Severity } from './types';

const tag = 'clippy-card-issue';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: ClippyCardIssue;
  }
}

/**
 * Card for displaying an issue. Extends `clippy-card` for its card chrome (background, border,
 * design-token surface) and its `pre-header`/`header`/`body`/`footer` slots.
 *
 * @property {Severity} severity - Severity of the issue, `"info"` by default; reflected on the element for styling
 *
 * @slot pre-header - Content above the header, e.g. a status or category label
 * @slot header - Card heading region
 * @slot body - Main card content
 * @slot footer - Footer content, e.g. actions or metadata
 *
 * @csspart pre-header - Styling hook for the pre-header element
 * @csspart header - Styling hook for the header element
 * @csspart body - Styling hook for the body element
 * @csspart footer - Styling hook for the footer element
 */
@safeCustomElement(tag)
export class ClippyCardIssue extends ClippyCard {
  /** Severity is reflected on the element for styling purposes */
  @property({ reflect: true }) severity: Severity = 'info';
}
