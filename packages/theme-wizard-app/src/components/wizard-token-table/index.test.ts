import type { ClippyTokenTable } from '@nl-design-system-community/clippy-components/clippy-token-table';
import type { TokenGroup } from '@nl-design-system-community/design-tokens-schema';
import { afterEach, describe, expect, it } from 'vitest';
import '.';
import type { WizardTokenTable } from '.';
import type Theme from '../../lib/Theme';

const tag = 'wizard-token-table';

const mount = async (groups: string, tokens: TokenGroup): Promise<WizardTokenTable> => {
  const el = document.createElement(tag) as WizardTokenTable;
  (el as unknown as { theme: Partial<Theme> }).theme = { tokens };
  el.setAttribute('groups', groups);
  document.body.append(el);
  await el.updateComplete;
  return el;
};

describe(`<${tag}>`, () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('skips group paths that do not exist in the theme', async () => {
    const md = { $type: 'dimension', $value: { unit: 'rem', value: 1 } };
    const el = await mount('basis.space.text.md, basis.space.text.6xl', { basis: { space: { text: { md } } } });

    const table = el.shadowRoot?.querySelector<ClippyTokenTable>('clippy-token-table');
    expect(table?.tokens).toEqual([md]);
  });
});
