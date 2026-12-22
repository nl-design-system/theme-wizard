import type {
  NavigationItems,
  NavigationItem,
} from '@nl-design-system-community/clippy-components/src/clippy-navigation-bar/types.js';
import '@nl-design-system-community/clippy-components/clippy-navigation-bar';
import '@nl-design-system-community/clippy-components/clippy-side-navigation';
import '@nl-design-system-community/clippy-components/clippy-page-header';
import '@nl-design-system-community/clippy-components/clippy-button';
import MoonFilledIcon from '@tabler/icons/filled/moon.svg?raw';
import MoonOutlineIcon from '@tabler/icons/outline/moon.svg?raw';
import '../wizard-feature-toggle';
import '../wizard-logo';

import { LitElement, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { t } from '../../i18n';
import { isDarkColorScheme, setDarkColorScheme, storeColorScheme, watchOsColorScheme } from '../../lib/color-scheme';
import styles from './styles';

const tag = 'wizard-page-header';

declare global {
  interface HTMLElementTagNameMap {
    [tag]: WizardPageHeader;
  }
}

const defaultNavigationItems: NavigationItems = [
  { href: '/wizard', label: t('nav.wizard') as string },
  { href: '/design-tokens', label: t('nav.identity') as string },
  { href: '/components', label: t('nav.components') as string },
  { href: '/style-guide', label: t('nav.styleGuide') as string },
  { href: '/publish-tokens', label: t('nav.publish') as string },
];

@customElement(tag)
export class WizardPageHeader extends LitElement {
  @property({ attribute: 'navigation-items', type: Array }) navigationItems: NavigationItems = defaultNavigationItems;

  @state() darkColorScheme = false;

  static override readonly styles = [styles];

  #stopWatchingOsColorScheme?: () => void;

  override connectedCallback() {
    super.connectedCallback();
    this.darkColorScheme = isDarkColorScheme();
    this.#stopWatchingOsColorScheme = watchOsColorScheme((dark) => {
      this.#applyColorScheme(dark);
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stopWatchingOsColorScheme?.();
  }

  #applyColorScheme(dark: boolean) {
    this.darkColorScheme = dark;
    setDarkColorScheme(dark);
  }

  #toggleColorScheme = () => {
    const dark = !this.darkColorScheme;
    this.#applyColorScheme(dark);
    storeColorScheme(dark ? 'dark' : 'light');
  };

  #hasCurrentInChildren = (items: NavigationItem[]): boolean => {
    return items.some((item) => {
      if (item.current) {
        return true;
      }
      if (item.items && item.items.length > 0) {
        return this.#hasCurrentInChildren(item.items);
      }
      return false;
    });
  };

  #parseNavigationItems = (items: NavigationItems): NavigationItems => {
    return items.map((item) => {
      const parsedItem = { ...item };

      if (item.items && item.items.length > 0 && this.#hasCurrentInChildren(item.items)) {
        parsedItem.current = true;
      }

      return parsedItem;
    });
  };

  override render() {
    const parsedNavigationItems = this.#parseNavigationItems(this.navigationItems);

    return html`
      <clippy-page-header variant="compact">
        <clippy-navigation-bar
          label=${t('nav.label')}
          .items=${parsedNavigationItems}
          slot="navigation-bar"
        ></clippy-navigation-bar>
        <clippy-side-navigation
          .items=${this.navigationItems}
          slot="navigation-drawer"
          label-expand-open=${t('nav.expandLabel.open')}
          label-expand-close=${t('nav.expandLabel.close')}
        ></clippy-side-navigation>
        <a class="wizard-page-header__logo" href="/" slot="logo">
          <wizard-logo></wizard-logo>
        </a>
        <clippy-button
          slot="end"
          toggle
          icon-only
          purpose="subtle-inverse"
          .pressed=${this.darkColorScheme}
          @click=${this.#toggleColorScheme}
        >
          <clippy-icon slot="iconStart"
            >${unsafeSVG(this.darkColorScheme ? MoonFilledIcon : MoonOutlineIcon)}</clippy-icon
          >
          ${t('nav.colorSchemeToggle')}
        </clippy-button>
        <wizard-validation-drawer slot="end"></wizard-validation-drawer>
      </clippy-page-header>
    `;
  }
}
