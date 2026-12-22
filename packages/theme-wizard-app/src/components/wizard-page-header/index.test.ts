import type { ClippyButton } from '@nl-design-system-community/clippy-components/clippy-button';
import { afterEach, describe, expect, it } from 'vitest';
import './index';
import { COLOR_SCHEME_STORAGE_KEY, DARK_COLOR_SCHEME_CLASS } from '../../lib/color-scheme';

const mount = async () => {
  const element = document.createElement('wizard-page-header');
  document.body.append(element);
  await element.updateComplete;
  const toggle = element.shadowRoot!.querySelector<ClippyButton>('clippy-button[toggle]')!;
  await toggle.updateComplete;
  return { element, toggle };
};

describe('wizard-page-header color scheme toggle', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
    document.documentElement.classList.remove(DARK_COLOR_SCHEME_CLASS);
  });

  it('reflects the current color scheme', async () => {
    document.documentElement.classList.add(DARK_COLOR_SCHEME_CLASS);
    const { toggle } = await mount();
    expect(toggle.pressed).toBe(true);
  });

  it('switches to dark and stores the choice on click', async () => {
    const { element, toggle } = await mount();
    expect(toggle.pressed).toBe(false);

    toggle.click();
    await element.updateComplete;

    expect(toggle.pressed).toBe(true);
    expect(document.documentElement.classList.contains(DARK_COLOR_SCHEME_CLASS)).toBe(true);
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark');
  });
});
