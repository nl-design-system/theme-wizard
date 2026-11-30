import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { WizardPageHeader } from '.';
import type { WizardFeatureToggle } from '../wizard-feature-toggle';
import { resetFeature, setFeature } from '../../lib/FeatureToggles';
import './index';

const tag = 'wizard-page-header';

const getDrawerToggle = async () => {
  document.body.innerHTML = `<${tag}></${tag}>`;
  const header = document.querySelector<WizardPageHeader>(tag)!;
  await header.updateComplete;
  const toggle = header.shadowRoot!.querySelector<WizardFeatureToggle>('wizard-feature-toggle')!;
  await toggle.updateComplete;
  return toggle;
};

describe(`<${tag}> validation drawer`, () => {
  beforeEach(() => {
    resetFeature();
  });

  afterEach(() => {
    resetFeature();
    document.body.innerHTML = '';
  });

  it('is hidden by default', async () => {
    const toggle = await getDrawerToggle();
    expect(toggle.getAttribute('feature-id')).toBe('validation-drawer');
    expect(toggle.shadowRoot?.querySelector('slot')).toBeNull();
  });

  it('is shown when the validation-drawer toggle is enabled', async () => {
    setFeature('validation-drawer', true);
    const toggle = await getDrawerToggle();
    const slot = toggle.shadowRoot?.querySelector('slot');
    expect(slot?.assignedElements().map((element) => element.localName)).toEqual(['wizard-validation-drawer']);
  });
});
