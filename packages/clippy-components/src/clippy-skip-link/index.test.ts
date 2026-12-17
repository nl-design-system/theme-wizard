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

  describe('Visibility properties', () => {
    it('has no modifier class by default (always visible)', async () => {
      await component.updateComplete;
      const anchor = component.shadowRoot?.querySelector('a');
      expect(anchor?.classList.contains('nl-skip-link')).toBe(true);
      expect(anchor?.classList.contains('nl-skip-link--visible')).toBe(false);
      expect(anchor?.classList.contains('nl-skip-link--visible-on-focus')).toBe(false);
    });

    it('defaults visible and visibleOnFocus to false', () => {
      expect(component.visible).toBe(false);
      expect(component.visibleOnFocus).toBe(false);
    });

    it('adds the nl-skip-link--visible class when visible is set', async () => {
      component.visible = true;
      await component.updateComplete;
      const anchor = component.shadowRoot?.querySelector('a');
      expect(anchor?.classList.contains('nl-skip-link--visible')).toBe(true);
    });

    it('adds the nl-skip-link--visible-on-focus class when visible-on-focus is set', async () => {
      component.visibleOnFocus = true;
      await component.updateComplete;
      const anchor = component.shadowRoot?.querySelector('a');
      expect(anchor?.classList.contains('nl-skip-link--visible-on-focus')).toBe(true);
    });

    it('reflects the visible-on-focus attribute', async () => {
      component.setAttribute('visible-on-focus', '');
      await component.updateComplete;
      expect(component.visibleOnFocus).toBe(true);
      const anchor = component.shadowRoot?.querySelector('a');
      expect(anchor?.classList.contains('nl-skip-link--visible-on-focus')).toBe(true);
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
