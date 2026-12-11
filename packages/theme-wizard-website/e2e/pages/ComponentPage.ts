import { type Locator, type Page } from '@playwright/test';

export class ComponentPage {
  constructor(public readonly page: Page) {}

  get url() {
    return '/components/code-block';
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async getInputOptions(label: string, value = '') {
    const input = this.page.getByLabel(label);
    await input.fill(value); // trigger the dropdown with options
    // Scope to this combobox's own listbox, not every option on the page
    const listboxId = await input.getAttribute('aria-controls');
    return this.page.locator(`[id="${listboxId}"]`).getByRole('option');
  }

  getComputedProperty(element: Locator, property: string) {
    return element.evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), property);
  }

  getComboboxPreviewElement(label: string): Locator {
    const combobox = this.page.locator(`clippy-token-combobox[name="${label}"]`);
    return combobox.locator('.clippy-combobox__slot .clippy-token-combobox__preview');
  }

  get sidebar(): Locator {
    return this.page.locator('clippy-side-navigation[label="Zijmenu"]');
  }

  sidebarLink(label: string): Locator {
    return this.sidebar.getByRole('link', { name: label, exact: true });
  }
}
