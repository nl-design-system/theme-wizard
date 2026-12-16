import { test, expect } from './fixtures/fixtures';

test('page has accessibility basics', async ({ basisTokensPage, page }) => {
  await basisTokensPage.goto();
  await expect(page).not.toHaveAutoDetectableA11yIssues();
});
