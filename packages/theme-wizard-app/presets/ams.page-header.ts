import type { BasisColorName } from '@nl-design-system-community/design-tokens-schema';
import type { TokenPreset } from '../src/utils/token-presets';

const colorRef = (group: BasisColorName, key: string) => ({
  $type: 'color',
  $value: `{basis.color.${group}.${key}}`,
});

const createPreset = (group: BasisColorName): TokenPreset => ({
  name: group,
  tokens: {
    ams: {
      'page-header': {
        'background-color': colorRef(group, 'bg-document'),
        'brand-name': {
          color: colorRef(group, 'color-document'),
        },
        'mega-menu': {
          button: {
            'background-color': colorRef(group, 'color-default'),
            color: colorRef(group, 'bg-default'),
            hover: {
              'background-color': colorRef(group, 'color-hover'),
              color: colorRef(group, 'bg-hover'),
            },
          },
        },
        menu: {
          item: {
            hover: {
              color: colorRef(group, 'color-hover'),
            },
          },
          link: {
            color: colorRef(group, 'color-default'),
          },
        },
      },
    },
  },
});

const groups: BasisColorName[] = ['accent-1', 'accent-1-inverse', 'accent-2', 'accent-2-inverse'];

export default groups.map(createPreset);
