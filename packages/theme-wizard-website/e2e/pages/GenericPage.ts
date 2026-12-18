import { type Locator, type Page, expect } from '@playwright/test';

/** Parts of the layout every page shares, like the page header */
export class GenericPage {
  constructor(public readonly page: Page) {}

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
