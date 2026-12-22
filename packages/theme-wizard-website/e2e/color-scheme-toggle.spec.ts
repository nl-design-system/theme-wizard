import { test, expect } from './fixtures/fixtures';
import { DARK_COLOR_SCHEME_CLASS } from './pages/GenericPage';

test.describe('color scheme toggle', () => {
  test('is light by default and toggles both ways', async ({ genericPage, page, wizardIndexPage }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await wizardIndexPage.goto();

    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'false');
    await expect(genericPage.root).not.toHaveClass(DARK_COLOR_SCHEME_CLASS);

    await genericPage.toggleColorScheme();
    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(genericPage.root).toHaveClass(DARK_COLOR_SCHEME_CLASS);
    expect(await genericPage.getStoredColorScheme()).toBe('dark');

    await genericPage.toggleColorScheme();
    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'false');
    await expect(genericPage.root).not.toHaveClass(DARK_COLOR_SCHEME_CLASS);
    expect(await genericPage.getStoredColorScheme()).toBeNull();
  });

  test('clears the stored choice when toggling back to the OS preference', async ({
    genericPage,
    page,
    wizardIndexPage,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await wizardIndexPage.goto();

    await genericPage.toggleColorScheme();
    await expect(genericPage.root).not.toHaveClass(DARK_COLOR_SCHEME_CLASS);
    expect(await genericPage.getStoredColorScheme()).toBe('light');

    await genericPage.toggleColorScheme();
    await expect(genericPage.root).toHaveClass(DARK_COLOR_SCHEME_CLASS);
    expect(await genericPage.getStoredColorScheme()).toBeNull();

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(genericPage.root).not.toHaveClass(DARK_COLOR_SCHEME_CLASS);
    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'false');
  });

  test('persists the choice across reloads', async ({ genericPage, page, wizardIndexPage }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await wizardIndexPage.goto();
    await genericPage.toggleColorScheme();
    await expect(genericPage.root).toHaveClass(DARK_COLOR_SCHEME_CLASS);

    await page.reload();
    await expect(genericPage.root).toHaveClass(DARK_COLOR_SCHEME_CLASS);
    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'true');
  });

  test('follows the OS preference without a stored choice', async ({ genericPage, page, wizardIndexPage }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await wizardIndexPage.goto();
    await expect(genericPage.root).toHaveClass(DARK_COLOR_SCHEME_CLASS);
    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'true');

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(genericPage.root).not.toHaveClass(DARK_COLOR_SCHEME_CLASS);
    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'false');
  });

  test('stored choice beats the OS preference', async ({ genericPage, page, wizardIndexPage }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await wizardIndexPage.goto();
    await genericPage.setStoredColorScheme('light');
    await page.reload();
    await expect(genericPage.root).not.toHaveClass(DARK_COLOR_SCHEME_CLASS);

    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(genericPage.root).not.toHaveClass(DARK_COLOR_SCHEME_CLASS);
    await expect(genericPage.colorSchemeToggle).toHaveAttribute('aria-pressed', 'false');
  });

  test('has no accessibility issues in dark mode', async ({ genericPage, page, wizardIndexPage }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await wizardIndexPage.goto();
    await genericPage.toggleColorScheme();
    await expect(genericPage.root).toHaveClass(DARK_COLOR_SCHEME_CLASS);
    await expect(page).not.toHaveAutoDetectableA11yIssues();
  });
});
