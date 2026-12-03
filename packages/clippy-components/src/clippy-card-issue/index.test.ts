import './index';
import { ClippyCard } from '@src/clippy-card';
import AlertCircleIcon from '@tabler/icons/outline/alert-circle.svg?raw';
import AlertTriangleIcon from '@tabler/icons/outline/alert-triangle.svg?raw';
import CircleCheckIcon from '@tabler/icons/outline/circle-check.svg?raw';
import InfoCircleIcon from '@tabler/icons/outline/info-circle.svg?raw';
import { describe, expect, it, afterEach } from 'vitest';
import { page } from 'vitest/browser';
import type { Purpose } from './types';
import { ClippyCardIssue } from './index';
import { purposes } from './types';

const expectedPurposeIcons: Record<Purpose, string> = {
  error: AlertTriangleIcon,
  info: InfoCircleIcon,
  success: CircleCheckIcon,
  warning: AlertCircleIcon,
};

const tag = 'clippy-card-issue';

describe(`<${tag}>`, () => {
  let component: ClippyCardIssue;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders', async () => {
    document.body.innerHTML = `
      <${tag}></${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardIssue;
    await component.updateComplete;
    await expect.element(component).toBeInTheDocument();
  });

  it('extends clippy-card', () => {
    document.body.innerHTML = `
      <${tag}></${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardIssue;
    expect(component).toBeInstanceOf(ClippyCard);
  });

  it('renders the card slots in the correct DOM order', async () => {
    document.body.innerHTML = `
      <${tag}>
        <span slot="header">header</span>
        <span slot="body">body</span>
        <span slot="footer">footer</span>
      </${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardIssue;
    await component.updateComplete;
    const slotNames = [...(component.shadowRoot?.querySelectorAll('slot') ?? [])].map((slot) => slot.name);
    expect(slotNames).toEqual(['header', 'link', 'body', 'footer']);
  });

  it('does not render a pre-header, even when one is slotted', async () => {
    document.body.innerHTML = `
      <${tag}>
        <span slot="pre-header">#42</span>
        <span slot="header">header</span>
      </${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardIssue;
    await component.updateComplete;
    expect(component.shadowRoot?.querySelector('slot[name="pre-header"]')).toBeNull();
    expect(component.shadowRoot?.querySelector('.clippy-card__pre-header')).toBeNull();
  });

  describe('title and headingLevel', () => {
    const getHeaderSlot = () => component.shadowRoot?.querySelector('slot[name="header"]') as HTMLSlotElement;

    it('renders the title as a clippy-heading fallback inside the header slot', async () => {
      document.body.innerHTML = `<${tag} title="Issue title"></${tag}>`;
      component = document.querySelector(tag) as ClippyCardIssue;
      await component.updateComplete;

      const heading = getHeaderSlot()?.querySelector('clippy-heading');
      expect(heading?.classList.contains('clippy-card-issue__title')).toBe(true);
      expect(heading?.textContent).toBe('Issue title');
      await expect.element(page.getByRole('heading', { name: 'Issue title' })).toBeInTheDocument();
    });

    it('renders the fallback heading at level 2 by default', async () => {
      document.body.innerHTML = `<${tag} title="Issue title"></${tag}>`;
      component = document.querySelector(tag) as ClippyCardIssue;
      await component.updateComplete;

      const heading = getHeaderSlot()?.querySelector('clippy-heading') as HTMLElement & {
        updateComplete: Promise<boolean>;
      };
      await heading.updateComplete;
      expect(heading.getAttribute('level')).toBe('2');
      expect(heading.shadowRoot?.querySelector('h2')).not.toBeNull();
    });

    it('renders the fallback heading at the given headingLevel', async () => {
      document.body.innerHTML = `<${tag} title="Issue title" headingLevel="3"></${tag}>`;
      component = document.querySelector(tag) as ClippyCardIssue;
      await component.updateComplete;

      const heading = getHeaderSlot()?.querySelector('clippy-heading') as HTMLElement & {
        updateComplete: Promise<boolean>;
      };
      await heading.updateComplete;
      expect(heading.getAttribute('level')).toBe('3');
      expect(heading.shadowRoot?.querySelector('h3')).not.toBeNull();
    });

    it('lets slotted header content override the title fallback', async () => {
      document.body.innerHTML = `
        <${tag} title="Fallback title">
          <h2 slot="header">Slotted title</h2>
        </${tag}>
      `;
      component = document.querySelector(tag) as ClippyCardIssue;
      await component.updateComplete;

      const slot = getHeaderSlot();
      expect(slot.assignedElements().map((el) => el.textContent)).toEqual(['Slotted title']);
      await expect.element(page.getByRole('heading', { name: 'Slotted title', level: 2 })).toBeInTheDocument();
      await expect.element(page.getByRole('heading', { name: 'Fallback title' })).not.toBeInTheDocument();
    });
  });

  describe('purpose', () => {
    it.each(purposes)('accepts purpose "%s" and reflects it on the attribute', async (purpose) => {
      document.body.innerHTML = `<${tag}></${tag}>`;
      component = document.querySelector(tag) as ClippyCardIssue;
      component.purpose = purpose;
      await component.updateComplete;
      expect(component.getAttribute('purpose')).toBe(purpose);
    });

    it('defaults to "info" and reflects it on the attribute', async () => {
      document.body.innerHTML = `<${tag}></${tag}>`;
      component = document.querySelector(tag) as ClippyCardIssue;
      await component.updateComplete;
      expect(component.purpose).toBe('info');
      expect(component.getAttribute('purpose')).toBe('info');
    });

    it.each(purposes)('renders the matching icon for purpose "%s" after the header slot', async (purpose) => {
      document.body.innerHTML = `
        <${tag} purpose="${purpose}">
          <span slot="header">Issue title</span>
        </${tag}>
      `;
      component = document.querySelector(tag) as ClippyCardIssue;
      await component.updateComplete;

      const header = component.shadowRoot?.querySelector('.clippy-card__header');
      const icon = header?.querySelector('clippy-icon') as HTMLElement;
      expect(icon?.classList.contains('clippy-card-issue__purpose-icon')).toBe(true);

      const pathData = (svg: Element) =>
        [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d')).join('|');
      const expectedSvg = new DOMParser().parseFromString(
        expectedPurposeIcons[purpose],
        'image/svg+xml',
      ).documentElement;
      expect(pathData(icon?.querySelector('svg') as Element)).toBe(pathData(expectedSvg));

      // Source order: the header slot comes before the icon
      const children = [...(header?.children ?? [])];
      expect(children[0].matches('slot[name="header"]')).toBe(true);
      expect(children[1]).toBe(icon);
    });
  });
});
