import type { NavigationItems } from '@nl-design-system-community/clippy-components/src/clippy-navigation-bar/types.js';

export const styleGuideItems: NavigationItems = [
  { href: '/color-system', label: 'Kleur systeem' },
  { href: '/typography-system', label: 'Typografie systeem' },
  { href: '/spacing-system', label: 'Witruimte systeem' },
  { href: '/border-system', label: 'Randen en lijnen systeem' },
  { href: '/design-tokens', label: 'Design tokens' },
];

const navigationItems: NavigationItems = [
  { href: '/', label: 'Stijlgids' },
  ...styleGuideItems,
  { href: '/download', label: 'Downloaden' },
];

export const getNavigationItems = (pathname: string): NavigationItems => {
  const currentPath = pathname.replace(/\/$/, '') || '/';
  return navigationItems.map((item) => ({ ...item, current: item.href === currentPath }));
};
