import type { BasisColorName, ColorNameKey } from '@nl-design-system-community/design-tokens-schema';
import type { TokenPreset } from '../src/utils/token-presets';

const colorRef = (group: BasisColorName, key: ColorNameKey) => ({
  $type: 'color',
  $value: `{basis.color.${group}.${key}}`,
});

const createPreset = (group: BasisColorName): TokenPreset => ({
  name: group,
  tokens: {
    nl: {
      'code-block': {
        'background-color': colorRef(group, 'bg-default'),
        color: colorRef(group, 'color-document'),
      },
    },
  },
});

const groups: BasisColorName[] = ['default', 'default-inverse'];

export default groups.map(createPreset);
