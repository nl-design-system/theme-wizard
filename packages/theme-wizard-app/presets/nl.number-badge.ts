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
      'number-badge': {
        'background-color': colorRef(group, 'bg-default'),
        color: colorRef(group, 'color-default'),
      },
    },
  },
});

const groups: BasisColorName[] = [
  'default',
  'default-inverse',
  'accent-1',
  'accent-1-inverse',
  'accent-2',
  'accent-2-inverse',
  'accent-3',
  'accent-3-inverse',
];

export default groups.map(createPreset);
