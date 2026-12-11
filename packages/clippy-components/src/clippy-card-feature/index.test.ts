import './index';
import { ClippyCardAsLink } from '@src/clippy-card-as-link';
import { describe, expect, it, afterEach } from 'vitest';
import { ClippyCardFeature } from './index';

const tag = 'clippy-card-feature';

describe(`<${tag}>`, () => {
  let component: ClippyCardFeature;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders', async () => {
    document.body.innerHTML = `
      <${tag}></${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardFeature;
    await component.updateComplete;
    await expect.element(component).toBeInTheDocument();
  });

  it('extends clippy-card-as-link', () => {
    document.body.innerHTML = `
      <${tag}></${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardFeature;
    expect(component).toBeInstanceOf(ClippyCardAsLink);
  });

  it('projects the link slot', async () => {
    document.body.innerHTML = `
      <${tag}>
        <a slot="link" href="/features/thema">Thema</a>
      </${tag}>
    `;
    component = document.querySelector(tag) as ClippyCardFeature;
    await component.updateComplete;
    const slot = component.shadowRoot?.querySelector('slot[name="link"]') as HTMLSlotElement;
    const [assigned] = slot.assignedElements();
    expect(assigned?.getAttribute('href')).toBe('/features/thema');
  });
});
