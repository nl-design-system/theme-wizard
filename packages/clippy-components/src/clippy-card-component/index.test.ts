import './index';
import { ClippyCardAsLink } from '@src/clippy-card-as-link';
import { describe, expect, it, afterEach } from 'vitest';
import { ClippyCardComponent } from './index';

const tag = 'clippy-card-component';

describe(`<${tag}>`, () => {
  let component: ClippyCardComponent;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders', async () => {
    document.body.innerHTML = `
      <${tag}></${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardComponent;
    await component.updateComplete;
    await expect.element(component).toBeInTheDocument();
  });

  it('extends clippy-card-as-link', () => {
    document.body.innerHTML = `
      <${tag}></${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardComponent;
    expect(component).toBeInstanceOf(ClippyCardAsLink);
  });

  it('projects the link slot', async () => {
    document.body.innerHTML = `
      <${tag}>
        <a slot="link" href="/components/button">Button</a>
      </${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardComponent;
    await component.updateComplete;
    const slot = component.shadowRoot?.querySelector('slot[name="link"]') as HTMLSlotElement;
    const [assigned] = slot.assignedElements();
    expect(assigned?.getAttribute('href')).toBe('/components/button');
  });
});
