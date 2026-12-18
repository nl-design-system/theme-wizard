import AxeBuilder from '@axe-core/playwright';
import { expect as baseExpect, test as baseTest, type Page } from '@playwright/test';
import { BasisTokenPage } from '../pages/BasisTokenPage';
import { BasisTokensPage } from '../pages/BasisTokensPage';
import { ComponentPage } from '../pages/ComponentPage';
import { GenericPage } from '../pages/GenericPage';
import { MinifyTokensPage } from '../pages/MinifyTokensPage';
import { NlTokenPage } from '../pages/NlTokenPage';
import { NlTokensPage } from '../pages/NlTokensPage';
import { PublishPage } from '../pages/PublishPage';
import { ReuseTokensPage } from '../pages/ReuseTokensPage';
import { ScraperPage } from '../pages/ScraperPage';
import { StagingTokensPage } from '../pages/StagingTokensPage';
import { StarterPickerPage } from '../pages/StarterPickerPage';
import { UploadTokensPage } from '../pages/UploadTokensPage';
import { ValidateTokensPage } from '../pages/ValidateTokensPage';
import { WizardIndexPage } from '../pages/WizardIndexPage';
import { WizardStepFormPage } from '../pages/WizardStepFormPage';

export const expect = baseExpect.extend({
  // Whether axe finds WCAG 2.2 AA violations on the page
  async toHaveAutoDetectableA11yIssues(page: Page) {
    const { violations } = await new AxeBuilder({ page }).analyze();

    return {
      message: () =>
        violations
          .map(({ id, help, nodes }) =>
            [`${id}: ${help}`, ...nodes.map(({ target }) => `  ${JSON.stringify(target)}`)].join('\n'),
          )
          .join('\n') || 'No axe violations found',
      pass: violations.length > 0,
    };
  },

  // Whether the validation drawer toggle's badge shows this many issue groups (no badge means 0)
  async toHaveIssueCount(page: Page, expected: number, options?: { timeout?: number }) {
    const toggle = new GenericPage(page).issueCountToggle;
    const name = expected === 0 ? /^Toon toegankelijkheidsmeldingen$/ : new RegExp(String.raw`\(\s*${expected}\s*\)$`);
    let pass: boolean;
    let actual: unknown;
    try {
      const expectation = this.isNot ? baseExpect(toggle).not : baseExpect(toggle);
      await expectation.toHaveAccessibleName(name, options);
      pass = !this.isNot;
    } catch (error) {
      actual = (error as { matcherResult?: { actual?: unknown } }).matcherResult?.actual;
      pass = this.isNot;
    }

    return {
      name: 'toHaveIssueCount',
      actual,
      expected,
      message: () =>
        `expected validation drawer toggle ${this.isNot ? 'not ' : ''}to show ${expected} issues, got name "${actual}"`,
      pass,
    };
  },
});

export const test = baseTest.extend<{
  basisTokenPage: BasisTokenPage;
  basisTokensPage: BasisTokensPage;
  genericPage: GenericPage;
  nlTokenPage: NlTokenPage;
  nlTokensPage: NlTokensPage;
  scraperPage: ScraperPage;
  minifyTokensPage: MinifyTokensPage;
  publishPage: PublishPage;
  reuseTokensPage: ReuseTokensPage;
  stagingTokensPage: StagingTokensPage;
  starterPickerPage: StarterPickerPage;
  componentPage: ComponentPage;
  uploadTokensPage: UploadTokensPage;
  validateTokensPage: ValidateTokensPage;
  wizardIndexPage: WizardIndexPage;
  wizardStepFormPage: WizardStepFormPage;
}>({
  basisTokenPage: async ({ page }, use) => {
    const basisTokenPage = new BasisTokenPage(page);
    await use(basisTokenPage);
  },
  basisTokensPage: async ({ page }, use) => {
    const themeWizard = new BasisTokensPage(page);
    await use(themeWizard);
  },
  componentPage: async ({ page }, use) => {
    const componentPage = new ComponentPage(page);
    await use(componentPage);
  },
  genericPage: async ({ page }, use) => {
    const genericPage = new GenericPage(page);
    await use(genericPage);
  },
  minifyTokensPage: async ({ page }, use) => {
    const minifyTokensPage = new MinifyTokensPage(page);
    await use(minifyTokensPage);
  },
  nlTokenPage: async ({ page }, use) => {
    const nlTokenPage = new NlTokenPage(page);
    await use(nlTokenPage);
  },
  nlTokensPage: async ({ page }, use) => {
    const nlTokensPage = new NlTokensPage(page);
    await use(nlTokensPage);
  },
  publishPage: async ({ page }, use) => {
    const publishPage = new PublishPage(page);
    await use(publishPage);
  },
  reuseTokensPage: async ({ page }, use) => {
    const reuseTokensPage = new ReuseTokensPage(page);
    await use(reuseTokensPage);
  },
  scraperPage: async ({ page }, use) => {
    const scraperPage = new ScraperPage(page);
    await use(scraperPage);
  },
  stagingTokensPage: async ({ page }, use) => {
    const stagingTokensPage = new StagingTokensPage(page);
    await use(stagingTokensPage);
  },
  starterPickerPage: async ({ page }, use) => {
    const starterPickerPage = new StarterPickerPage(page);
    await use(starterPickerPage);
  },
  uploadTokensPage: async ({ page }, use) => {
    const uploadTokensPage = new UploadTokensPage(page);
    await use(uploadTokensPage);
  },
  validateTokensPage: async ({ page }, use) => {
    const validateTokensPage = new ValidateTokensPage(page);
    await use(validateTokensPage);
  },
  wizardIndexPage: async ({ page }, use) => {
    const wizardIndexPage = new WizardIndexPage(page);
    await use(wizardIndexPage);
  },
  wizardStepFormPage: async ({ page }, use) => {
    const wizardStepFormPage = new WizardStepFormPage(page);
    await use(wizardStepFormPage);
  },
});
