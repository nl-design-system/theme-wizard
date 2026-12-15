import { test, expect } from './fixtures/fixtures';

test.beforeEach(async ({ starterPickerPage }) => {
  await starterPickerPage.goto();
});

test('Accessibility basics', async ({ page }) => {
  await expect(page).not.toHaveAutoDetectableA11yIssues();
});

test('choosing "Met de huisstijl van een website" redirects to the scraper page', async ({ page, scraperPage }) => {
  await page.getByRole('link', { name: "Navigeer naar 'Huisstijl ophalen'" }).click();
  await expect(page).toHaveURL(new RegExp(scraperPage.url));
});

test('choosing "Met het Start Thema" redirects to the wizard page', async ({ page, wizardIndexPage }) => {
  await page.getByRole('link', { name: "Navigeer naar 'Start'" }).click();
  await expect(page).toHaveURL(new RegExp(wizardIndexPage.url));
});

test('choosing "Met een eigen thema" redirects to the theme upload page', async ({ page, uploadTokensPage }) => {
  await page.getByRole('link', { name: "Navigeer naar 'Thema uploaden'" }).click();
  await expect(page).toHaveURL(new RegExp(uploadTokensPage.url));
});
