import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import type { WizardFeatureToggle } from '.';
import { resetFeature, setFeature } from '../../lib/FeatureToggles';
import './index';

const tag = 'wizard-feature-toggle';

const mount = async (featureId: string): Promise<WizardFeatureToggle> => {
  document.body.innerHTML = `<${tag} feature-id="${featureId}"><p>Feature content</p></${tag}>`;
  const element = document.querySelector<WizardFeatureToggle>(tag)!;
  await element.updateComplete;
  return element;
};

describe(`<${tag}>`, () => {
  beforeEach(() => {
    resetFeature();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    resetFeature();
    vi.restoreAllMocks();
  });

  it('shows its children when the feature is enabled', async () => {
    setFeature('scraper-minimum-loading-time', true);
    await mount('scraper-minimum-loading-time');
    await expect.element(page.getByText('Feature content')).toBeVisible();
  });

  it('hides its children when the feature is disabled', async () => {
    setFeature('scraper-minimum-loading-time', false);
    await mount('scraper-minimum-loading-time');
    await expect.element(page.getByText('Feature content')).not.toBeVisible();
  });

  it('updates live when the toggle changes', async () => {
    const element = await mount('scraper-minimum-loading-time');

    setFeature('scraper-minimum-loading-time', true);
    await element.updateComplete;
    await expect.element(page.getByText('Feature content')).toBeVisible();

    setFeature('scraper-minimum-loading-time', false);
    await element.updateComplete;
    await expect.element(page.getByText('Feature content')).not.toBeVisible();
  });

  it('re-evaluates when feature-id changes', async () => {
    const element = await mount('scraper-minimum-loading-time');
    element.setAttribute('feature-id', 'scraper-minimum-loading-time');
    await element.updateComplete;
    await expect.element(page.getByText('Feature content')).toBeVisible();
  });

  it('stops listening once removed from the DOM', async () => {
    const element = await mount('scraper-minimum-loading-time');
    element.remove();
    setFeature('scraper-minimum-loading-time', true);
    expect(element.isUpdatePending).toBe(false);
  });

  it('hides its children for an unknown feature-id', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount('does-not-exist');
    await expect.element(page.getByText('Feature content')).not.toBeVisible();
  });
});
