import './index';
import { ClippyCard } from '@src/clippy-card';
import { describe, expect, it, afterEach } from 'vitest';
import { ClippyCardIssue } from './index';
import { severities } from './types';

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
        <span slot="pre-header">#42</span>
        <span slot="header">header</span>
        <span slot="body">body</span>
        <span slot="footer">footer</span>
      </${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardIssue;
    await component.updateComplete;
    const slotNames = [...(component.shadowRoot?.querySelectorAll('slot') ?? [])].map((slot) => slot.name);
    expect(slotNames).toEqual(['header', 'link', 'pre-header', 'body', 'footer']);
  });

  describe('severity', () => {
    it.each(severities)('accepts severity "%s" and reflects it on the attribute', async (severity) => {
      document.body.innerHTML = `<${tag}></${tag}>`;
      component = document.querySelector(tag) as ClippyCardIssue;
      component.severity = severity;
      await component.updateComplete;
      expect(component.getAttribute('severity')).toBe(severity);
    });

    it('defaults to "info" and reflects it on the attribute', async () => {
      document.body.innerHTML = `<${tag}></${tag}>`;
      component = document.querySelector(tag) as ClippyCardIssue;
      await component.updateComplete;
      expect(component.severity).toBe('info');
      expect(component.getAttribute('severity')).toBe('info');
    });
  });
});
