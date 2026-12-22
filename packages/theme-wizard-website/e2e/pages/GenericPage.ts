import { type Locator, type Page, expect } from '@playwright/test';

const COLOR_SCHEME_STORAGE_KEY = 'ma-color-scheme';

export const DARK_COLOR_SCHEME_CLASS = /ma-theme--color-scheme-dark/;

/** Parts of the layout every page shares, like the page header */
export class GenericPage {
  constructor(public readonly page: Page) {}

  get root(): Locator {
    return this.page.locator('html');
  }

  get colorSchemeToggle(): Locator {
    return this.page.getByRole('button', { name: 'Donkere modus' });
  }

  async toggleColorScheme() {
    await this.colorSchemeToggle.click();
  }

  async getStoredColorScheme(): Promise<string | null> {
    return this.page.evaluate((key) => localStorage.getItem(key), COLOR_SCHEME_STORAGE_KEY);
  }

  async setStoredColorScheme(scheme: 'light' | 'dark' | null) {
    await this.page.evaluate(
      ({ key, scheme }) => {
        if (scheme === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, scheme);
        }
      },
      { key: COLOR_SCHEME_STORAGE_KEY, scheme },
    );
  }

  get issueCountToggle(): Locator {
    return this.page.getByRole('button', { name: /^Toon toegankelijkheidsmeldingen/ });
  }

  /** Number of issue groups on the validation drawer toggle's badge (0 without badge) */
  async getIssueCount(): Promise<number> {
    await expect(this.issueCountToggle).toBeVisible();
    // Accessible name is `Toon toegankelijkheidsmeldingen ( 12 )` when there are issues
    const match = /\(\s*(\d+)\s*\)/.exec(await this.issueCountToggle.ariaSnapshot());
    return match ? Number(match[1]) : 0;
  }
}
