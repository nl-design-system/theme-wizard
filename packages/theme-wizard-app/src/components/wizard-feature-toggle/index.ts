import { safeCustomElement } from '@nl-design-system-community/clippy-components/lib/decorators';
import { html, LitElement, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { isFeatureEnabled, onFeatureToggleChange, type FeatureId } from '../../lib/FeatureToggles';
import styles from './styles';

const tag = 'wizard-feature-toggle';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: WizardFeatureToggle;
  }
}

/**
 * Renders its children only while the feature toggle `feature-id` is enabled.
 *
 * @element wizard-feature-toggle
 * @slot - Content shown when the feature is enabled
 */
@safeCustomElement(tag)
export class WizardFeatureToggle extends LitElement {
  @property({ attribute: 'feature-id' }) featureId = '';

  @state() private enabled = false;

  #unsubscribe?: () => void;

  static override readonly styles = [styles];

  override connectedCallback() {
    super.connectedCallback();
    this.#unsubscribe = onFeatureToggleChange(this.#update);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#unsubscribe?.();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has('featureId')) {
      this.#update();
    }
  }

  readonly #update = () => {
    this.enabled = this.featureId ? isFeatureEnabled(this.featureId as FeatureId) : false;
  };

  override render() {
    return this.enabled ? html`<slot></slot>` : nothing;
  }
}
