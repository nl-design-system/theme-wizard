import './index';
import { describe, expect, it, afterEach, beforeEach } from 'vitest';
import { ClippySkipLink } from './index';

const tag = 'clippy-skip-link';

describe(`<${tag}>`, () => {
  let component: ClippySkipLink;

  beforeEach(() => {
    document.body.innerHTML = `
      <${tag} href="#main">Skip to main content</${tag}>
    `;
    component = document.querySelector(tag) as ClippySkipLink;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('Basic rendering', () => {
    it('renders', async () => {
      await component.updateComplete;
      await expect.element(component).toBeInTheDocument();
    });

    it('renders an anchor element', async () => {
      await component.updateComplete;
      const anchor = component.shadowRoot?.querySelector('a');
      expect(anchor).not.toBeNull();
    });
  });

  describe('Href property', () => {
    it('passes the href attribute to the anchor', async () => {
      await component.updateComplete;
      const anchor = component.shadowRoot?.querySelector('a');
      expect(anchor?.getAttribute('href')).toBe('#main');
    });

    it('updates the anchor href when the property changes', async () => {
      component.href = '#footer';
      await component.updateComplete;
      const anchor = component.shadowRoot?.querySelector('a');
      expect(anchor?.getAttribute('href')).toBe('#footer');
    });
  });

  describe('Slots', () => {
    it('renders content in the default slot', async () => {
      await component.updateComplete;
      const slot = component.shadowRoot?.querySelector('slot:not([name])') as HTMLSlotElement;
      const assigned = slot.assignedNodes();
      expect(assigned).toHaveLength(1);
      expect(assigned[0].textContent).toBe('Skip to main content');
    });
  });
});
