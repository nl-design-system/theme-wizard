import type { TemplateResult } from 'lit';
import { ERROR_CODES, INVALID_VALUE_REASONS } from '@nl-design-system-community/design-tokens-schema';
import { html } from 'lit';
import { getTokenUrlResolver } from '../contexts/token-url';
import ValidationIssue from '../lib/ValidationIssue';
import { t } from './';

const formatNumber = (value: number | undefined, locale: string): string => {
  if (value === undefined) return '';
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 }).format(value);
};

/**
 * Renders a token path in bold, as a link to its editable page when the host provided a
 * `TokenUrlResolver` with a URL for the token (see `provideTokenUrlResolver`).
 */
const renderToken = (token: string): TemplateResult => {
  const href = getTokenUrlResolver()?.(token);
  return html`<span>${href ? html`<a class="nl-link" href=${href}>${token}</a>` : token}</span>`;
};

type InvalidTokenValueTexts = {
  /** Expected format per $type, used when we can't tell more precisely what's wrong */
  expected: Record<string, string>;
  fallback: (tokenType: string) => string;
  missingUnit: (units: string) => string;
  or: string;
  suggestion: (value: string) => string;
  unsupportedUnit: (unit: string, units: string) => string;
};

/**
 * Explain what is wrong with a token value, based on the reason the schema found (e.g. a missing unit)
 */
const renderInvalidTokenValue = (issue: ValidationIssue, texts: InvalidTokenValueTexts): string => {
  const tokenType = String(issue['tokenType'] ?? '');
  const allowedUnits = (issue['allowedUnits'] as string[] | undefined) ?? [];
  const units = allowedUnits.map((unit) => `\`${unit}\``).join(` ${texts.or} `);
  const suggestion = issue['suggestion'];

  switch (issue['reason']) {
    case INVALID_VALUE_REASONS.MISSING_UNIT:
      return [texts.missingUnit(units), typeof suggestion === 'string' ? texts.suggestion(suggestion) : '']
        .join(' ')
        .trim();
    case INVALID_VALUE_REASONS.UNSUPPORTED_UNIT:
      return texts.unsupportedUnit(String(issue['unit']), units);
    default:
      return texts.expected[tokenType] ?? texts.fallback(tokenType);
  }
};

export const en = {
  back: 'Back',
  cancel: 'Cancel',
  close: 'Close',
  colorDescription: {
    gray: 'gray',
    hue: {
      blue: 'blue',
      cyan: 'cyan',
      green: 'green',
      indigo: 'indigo',
      limeGreen: 'lime green',
      magenta: 'magenta',
      orange: 'orange',
      pink: 'pink',
      purple: 'purple',
      red: 'red',
      violet: 'violet',
      yellow: 'yellow',
    },
    lightness: {
      almostBlack: 'almost-black ',
      almostWhite: 'almost-white ',
      dark: 'dark ',
      light: 'light ',
      medium: '',
      slightlyDarker: 'slightly darker ',
      veryDark: 'very dark ',
      veryLight: 'very light ',
    },
    namedColors: {
      black: 'black',
      maroon: 'maroon',
      navyBlue: 'navy blue',
      oliveGreen: 'olive green',
      red: 'red',
      salmon: 'salmon',
      white: 'white',
    },
    saturation: {
      almostGray: 'almost grayish ',
      dull: 'dull ',
      fairlyBright: 'fairly vivid ',
      fairlyDeep: 'fairly deep ',
      gray: 'grayish ',
      somewhatDull: 'somewhat dull ',
      somewhatWashedOut: 'somewhat washed-out ',
      veryBright: 'very vivid ',
      veryDeep: 'very deep ',
      veryDull: 'very dull ',
      veryWashedOut: 'very washed-out ',
      washedOut: 'washed-out ',
    },
  },
  colors: {
    blue: 'blue',
    brown: 'brown',
    cyan: 'cyan',
    gray: 'gray',
    green: 'green',
    magenta: 'magenta',
    orange: 'orange',
    pink: 'pink',
    red: 'red',
    violet: 'violet',
    yellow: 'yellow',
  },
  continue: 'Continue',
  copyToClipboard: 'Copy to clipboard',
  footer: {
    colophon: {
      about: html`The Theme Wizard is developed by the Expert team Digital Accessibility as part of
        <a class="nl-link" href="https://nldesignsystem.nl">NL Design System</a>.`,
      accessibilityStatement: 'Accessbility',
      contact: 'Contact',
      label: 'Colophon',
      privacyStatement: 'Privacy statement',
    },
    otherLinks: {
      label: 'Tools',
      minifyTokens: 'Minify tokens',
      reuseTokens: 'Reuse tokens',
      validateTokens: 'Validate tokens',
    },
  },
  loading: 'Loading...',
  nav: {
    colorSchemeToggle: 'Dark mode',
    components: 'Components',
    expandLabel: {
      close: 'Close submenu for:',
      open: 'Open submenu for:',
    },
    identity: 'Identity',
    label: 'Main menu',
    publish: 'Publish',
    styleGuide: 'Style guide',
    wizard: 'Start',
  },
  save: 'Save',
  scraper: {
    errors: {
      connectionRefused: 'This website does not seem to exist.',
      error: 'Cannot analyze this website',
      forbidden: 'This website does not allow analysis.',
      notFound: 'This website or webpage cannot be found.',
      timeOut: 'It takes too long for this website to respond.',
    },
    input: {
      description: 'E.g. gemeentevoorbeeld.nl',
      label: 'Website URL',
    },
    intro: 'Use the Theme Wizard to easily make an NL Design System theme for your organisation.',
    invalidUrl: 'Please fill in a valid URL',
    loaders: {
      loader1: {
        heading: 'Typography',
        text: 'Fetching styles from {{url}}',
      },
      loader2: {
        heading: 'Colors',
        text: 'Fetching styles from {{url}}',
      },
    },
    proceedWithoutScrape: 'Continue without fetching brand elements',
    submit: 'Analyze',
  },
  stagedTokens: {
    count: 'Count',
    nothingFound: 'No tokens found.',
    preview: 'Preview',
    staged: 'Staged',
    value: 'Value',
  },
  styleGuide: {
    colorSystem: {
      background: 'Background',
      border: 'Borders and lines',
      foreground: 'Foreground',
    },
    details: 'Details',
    detailsDialog: {
      copyToClipboard: 'Copy to clipboard: ',
      tokenReferenceList: {
        empty: 'This token is unused',
        title: 'Where is this token used?',
      },
    },
    reference: 'Reference',
    referenceTo: 'Reference to',
    sample: 'Sample',
    sections: {
      space: {
        block: {
          title: 'Block',
        },
        column: {
          title: 'Column',
        },
        inline: {
          title: 'Inline',
        },
        row: {
          title: 'Row',
        },
        text: {
          title: 'Text',
        },
      },
      typography: {
        families: {
          title: 'Font families',
        },
        sizes: {
          title: 'Font sizes',
        },
      },
    },
    showDetails: 'Show details',
    tokenName: 'Name',
    value: 'Value',
  },
  themePresetForm: {
    confirm: 'Continue with this theme',
    submit: 'Use theme',
    summary: {
      filledFromDefaults: ({ count }: { count: number }) =>
        count === 1
          ? '1 token was completed using the Start-thema:'
          : `${count} tokens were completed using the Start-thema:`,
      softIssues: ({ count }: { count: number }) =>
        count === 1
          ? '1 quality warning found (contrast, font size, or line height)'
          : `${count} quality warnings found (contrast, font size, or line height)`,
      uploadedTokens: ({ count }: { count: number }) =>
        count === 1 ? 'Found 1 token in your file' : `Found ${count} tokens in your file`,
    },
  },
  themeResetDialog: {
    body: 'Are you sure you want to reset all token values to their defaults? This cannot be undone.',
    cancel: () => t('cancel'),
    confirm: 'Reset theme',
    title: 'Reset theme',
    triggerText: 'Start over',
  },
  tokenDownloadDialog: {
    body: 'There are still errors in your theme. This may lead to issues with readability, contrast, or consistency. Do you still want to download the tokens?',
    cancel: () => t('cancel'),
    downloadAnyway: 'Download anyway',
    title: 'Theme contains errors',
    triggerText: 'Download tokens as JSON',
  },
  tokenMinifyForm: {
    submit: 'Minify theme',
  },
  tokenReuseForm: {
    applySuggestions: {
      submit: 'Apply suggestions',
    },
    submit: 'Find reusable tokens',
    suggestions: {
      label: 'Suggested token reuse',
      notFound: 'No suggestions found',
      table: {
        header: {
          suggestedTokenPath: 'Suggested token',
          tokenPath: 'Token',
          tokenValue: 'Value',
        },
      },
    },
  },
  tokens: {
    fieldLabels: {
      basis: {
        'border-radius': { label: 'Border radius' },
        'border-width': { label: 'Border width' },
        color: {
          'accent-1': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#accent-1-accent-2-en-accent-3',
            label: 'Accent 1',
          },
          'accent-2': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#accent-1-accent-2-en-accent-3',
            label: 'Accent 2',
          },
          'accent-3': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#accent-1-accent-2-en-accent-3',
            label: 'Accent 3',
          },
          'action-1': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#action-1-en-action-2',
            label: 'Action 1',
          },
          'action-2': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#action-1-en-action-2',
            label: 'Action 2',
          },
          default: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#default',
            label: 'Default',
          },
          disabled: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#disabled',
            label: 'Disabled',
          },
          highlight: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#highlight--selected',
            label: 'Highlight',
          },
          info: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Info',
          },
          negative: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Negative',
          },
          positive: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Positive',
          },
          selected: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#highlight--selected',
            label: 'Selected',
          },
          warning: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Warning',
          },
        },
        colors: 'Colors',
        space: {
          block: { label: 'Block' },
          column: { label: 'Column' },
          inline: { label: 'Inline' },
          row: { label: 'Row' },
          text: { label: 'Text' },
        },
        spacing: 'Spacing',
        text: {
          'font-family': {
            default: { label: 'Default' },
            monospace: { label: 'Monospace' },
          },
          'font-size': { label: 'Font size' },
          'font-weight': {
            bold: { label: 'Bold' },
            default: { label: 'Default' },
          },
          'line-height': { label: 'Line height' },
        },
        typography: 'Typography',
      },
      bodyFont: 'Running text',
      headingFont: 'Headings',
    },
    types: {
      color: 'Color',
      colors: 'Colors',
      fontFamilies: 'Font families',
      fontSize: 'Font size',
      fontSizes: 'Font sizes',
      typography: 'Typography',
    },
  },
  tokensPresets: {
    placeholder: 'Choose a preset',
  },
  tokensTable: {
    name: 'Name',
    actions: 'Actions',
    copy: 'Copy',
    example: 'Example',
    value: 'Value',
  },
  tokenValidationForm: {
    downloadTokens: 'Download theme (JSON)',
    excludeParentKeys: {
      label: 'This is a source file (not generated by Style Dictionary).',
    },
    fileInput: {
      label: 'Add theme',
    },
    result: {
      errors: ({ count }: { count: number }) =>
        count === 1 ? 'Bummer, 1 error found' : `Bummer, ${count} errors found`,
      label: 'Validation result',
      noErrors: 'Hurray, no errors found!',
    },
    submit: 'Validate theme',
  },
  unknown: 'Unknown error',
  validation: {
    error: {
      [ERROR_CODES.FONT_SIZE_NO_REM]: {
        label: 'Font-size must use `rem` unit',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.fontSizeNoRem', { token: issue.referredToken })}.
          ${t('validation.issue.unitValue', { value: issue.actual })}.`;
        },
      },
      [ERROR_CODES.FONT_SIZE_TOO_SMALL]: {
        label: 'Font size too small',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.fontSizeTooSmall', { token: issue.referredToken })}.
          ${t('validation.issue.fontSizeValue', { value: issue.actual })}.
          ${t('validation.issue.minimalNeeded', { value: issue.minimum })}.`;
        },
      },
      [ERROR_CODES.INSUFFICIENT_CONTRAST]: {
        label: 'Insufficient contrast',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.invalidContrastWith', { token: issue.referredToken })}.
          ${t('validation.issue.contrastValue', { value: formatNumber(issue.actual, 'en') })}.
          ${t('validation.issue.minimalNeeded', { value: formatNumber(issue.minimum, 'en') })}.`;
        },
      },
      [ERROR_CODES.INVALID_REF]: {
        label: 'Invalid reference',
        message(issue: ValidationIssue): TemplateResult {
          return html`<p>${issue.path}</p>`;
        },
      },
      [ERROR_CODES.INVALID_TOKEN_VALUE]: {
        label: 'Invalid value',
        message: (issue: ValidationIssue): string =>
          renderInvalidTokenValue(issue, {
            expected: {
              color: 'Use a color, for example `#1a1a1a` or `rgb(26 26 26)`.',
              dimension: 'Use a number with `px` or `rem`, for example `16px` or `1rem`.',
              duration: 'Use a number with `ms` or `s`, for example `200ms`.',
              fontFamily: 'Use one or more font names, for example `Arial, sans-serif`.',
              number: 'Use a number, for example `1.5`.',
              shadow: 'Use a shadow with lengths in `px` or `rem` and a color, for example `0px 2px 4px 0px #000000`.',
            },
            fallback: (tokenType) => `This is not a valid ${tokenType} value.`,
            missingUnit: (units) => `Add a unit: ${units}.`,
            or: 'or',
            suggestion: (value) => `For example \`${value}\`.`,
            unsupportedUnit: (unit, units) => `The unit \`${unit}\` is not supported, use ${units}.`,
          }),
      },
      [ERROR_CODES.LINE_HEIGHT_TOO_SMALL]: {
        label: 'Line height too small',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.lineHeightTooSmall', { token: issue.referredToken })}.
          ${t('validation.issue.lineHeight', { value: issue.actual })}.
          ${t('validation.issue.minimalNeeded', { value: issue.minimum })}.`;
        },
      },
      [ERROR_CODES.UNEXPECTED_UNIT]: {
        label: 'Unexpected unit.',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.unexpectedUnit', { token: issue.referredToken })}.`;
        },
      },
      unknown: {
        label: 'Unknown error',
        message: 'Unknown error. Enter a valid value.',
      },
    },
    group: {
      affectedTokens: ({ count }: { count: number }): string =>
        count === 1 ? '1 related issue' : `${count} related issues`,
    },
    issue: {
      contrastValue: 'Contrast: {{value}}',
      fontSizeNoRem: ({ token }: { token: string }) => {
        const guidelinesLink = html`<a
          class="nl-link"
          href="https://nldesignsystem.nl/richtlijnen/stijl/typografie/voorkeur"
          target="_blank"
          >View guidelines</a
        >`;
        if (!token) {
          return html`Font size does not use \`rem\`. ${guidelinesLink}`;
        }

        return html`Font size does not use \`rem\` in <strong>${token}</strong>. ${guidelinesLink}`;
      },
      fontSizeTooSmall: ({ token }: { token: string }) => {
        const guidelinesLink = html`
          <a href="https://nldesignsystem.nl/richtlijnen/stijl/typografie/lettergrootte/" target="_blank">
            View guidelines
          </a>
        `;
        if (!token) return html`Font size is too small. ${guidelinesLink}`;

        return html`Font size is too small in <strong>${token}</strong>. ${guidelinesLink}`;
      },
      fontSizeValue: 'Font size: {{value}}',
      invalidContrastWith: ({ token }: { token: string }) => {
        if (!token) return html`Insufficient contrast`;

        return html`Insufficient contrast with ${renderToken(token)}`;
      },
      lineHeight: 'Line height: {{value}}',
      lineHeightTooSmall: ({ token }: { token: string }) => {
        const guidelinesLink = html`
          <a
            href="https://nldesignsystem.nl/richtlijnen/stijl/typografie/regelafstand/#zorg-voor-een-comfortabele-regelafstand"
            target="_blank"
          >
            View guidelines
          </a>
        `;
        if (!token) return html`Line height too small. ${guidelinesLink}`;

        return html`Line height too small in <strong>${token}</strong>. ${guidelinesLink}`;
      },
      minimalNeeded: ({ value }: { value: string }) => html`Required minimum: ${value}`,
      unexpectedUnit: 'Unexpected unit. Use a plain number instead.',
      unitValue: 'Used unit: `{{value}}`',
    },
  },
  wizard: {
    stepForm: {
      errorNoToken: 'Error: no token at path {{path}}, make sure to use a correct token path.',
      foundScrapedValues: 'Found values on website',
      foundThemeValues: 'Suggested values',
      noRecommendations: 'No recommendations to show.',
      sample: {
        heading: 'Example of a heading.',
        paragraph: 'Example text. The quick brown fox jumps over the lazy dog.',
        preview: {
          alert: {
            error: {
              heading: 'Example: something went wrong',
            },
            info: {
              heading: 'Example: for your information',
            },
            paragraph:
              'This is example text a user might see. We could add more text here to take up more space if needed.',
            positive: {
              heading: 'Example: that worked',
            },
            warning: {
              heading: 'Example: watch out',
            },
          },
          button: 'Click me!',
          link: {
            linkText: 'a link',
            prefix: 'Example text with',
            suffix: 'you can click on.',
          },
        },
      },
      showFewerTokens: 'Show fewer options',
      showMoreTokens: 'Show all options ({{tokenCount}})',
    },
    taskNavigation: {
      done: 'Task completed',
      navigateTo: 'Navigate to ‘{{item}}’',
    },
    validationDrawer: {
      noChanges: {
        label: 'Nothing changed',
        message: 'You haven’t changed your theme yet.',
      },
      noIssues: {
        label: 'Well done!',
        message: 'Your theme looks good.',
      },
      title: 'Errors, warnings or tips',
      toggle: 'Show accessibility notifications',
    },
  },
};

export const nl = {
  back: 'Terug',
  cancel: 'Annuleren',
  close: 'Sluiten',
  colorDescription: {
    gray: 'grijs',
    hue: {
      blue: 'blauw',
      cyan: 'cyaan',
      green: 'groen',
      indigo: 'indigo',
      limeGreen: 'limoengroen',
      magenta: 'magenta',
      orange: 'oranje',
      pink: 'roze',
      purple: 'paars',
      red: 'rood',
      violet: 'violet',
      yellow: 'geel',
    },
    lightness: {
      almostBlack: 'bijna zwarte ',
      almostWhite: 'bijna witte ',
      dark: 'donker',
      light: 'licht',
      medium: '',
      slightlyDarker: 'iets donkerder ',
      veryDark: 'heel donker ',
      veryLight: 'heel licht ',
    },
    namedColors: {
      black: 'zwart',
      maroon: 'kastanjebruin',
      navyBlue: 'marineblauw',
      oliveGreen: 'olijfgroen',
      red: 'rood',
      salmon: 'zalm',
      white: 'wit',
    },
    saturation: {
      almostGray: 'bijna grijze ',
      dull: 'doffe ',
      fairlyBright: 'tamelijk heldere ',
      fairlyDeep: 'tamelijk diepe ',
      gray: 'grijze ',
      somewhatDull: 'enigszins doffe ',
      somewhatWashedOut: 'enigszins fletse ',
      veryBright: 'erg heldere ',
      veryDeep: 'erg diepe ',
      veryDull: 'erg doffe ',
      veryWashedOut: 'erg fletse ',
      washedOut: 'fletse ',
    },
  },
  colors: {
    blue: 'blauw',
    brown: 'bruin',
    cyan: 'cyaan',
    gray: 'grijs',
    green: 'groen',
    magenta: 'magenta',
    orange: 'oranje',
    pink: 'roze',
    red: 'rood',
    violet: 'violet',
    yellow: 'geel',
  },
  continue: 'Doorgaan',
  copyToClipboard: 'Kopieer naar klembord',
  footer: {
    colophon: {
      about: html`De Theme Wizard is ontwikkeld door het Expertteam Digitale Toegankelijkheid in opdracht van
        <a class="nl-link" href="https://nldesignsystem.nl">NL Design System</a>.`,
      accessibilityStatement: 'Toegankelijkheid',
      contact: 'Contact',
      label: 'Colofon',
      privacyStatement: 'Privacyverklaring',
    },
    otherLinks: {
      label: 'Hulpmiddelen',
      minifyTokens: 'Verklein tokens',
      reuseTokens: 'Hergebruik tokens',
      validateTokens: 'Valideer tokens',
    },
  },
  loading: 'Laden...',
  nav: {
    colorSchemeToggle: 'Donkere modus',
    components: 'Componenten',
    expandLabel: {
      close: 'Sluit het submenu voor:',
      open: 'Open het submenu voor:',
    },
    identity: 'Huisstijl',
    label: 'Hoofdmenu',
    publish: 'Publiceren',
    styleGuide: 'Stijlgids',
    wizard: 'Start',
  },
  save: 'Opslaan',
  scraper: {
    errors: {
      connectionRefused: 'Deze website lijkt niet te bestaan.',
      error: 'Kan deze website niet analyseren',
      forbidden: 'Deze website staat niet toe om geanalyseerd te worden.',
      notFound: 'Deze pagina kan niet worden gevonden.',
      timeOut: 'Deze website reageert te langzaam om te kunnen analyseren',
    },
    input: {
      description: 'Bijvoorbeeld gemeentevoorbeeld.nl',
      label: 'Website URL',
    },
    intro: 'Met de Theme Wizard maak je gemakkelijk een NL Design System thema voor jouw organisatie.',
    invalidUrl: 'Vul een valide URL in',
    loaders: {
      loader1: {
        heading: 'Typografie',
        text: 'Huisstijl ophalen van {{url}}',
      },
      loader2: {
        heading: 'Kleuren',
        text: 'Huisstijl ophalen van {{url}}',
      },
    },
    proceedWithoutScrape: 'Doorgaan zonder huisstijl ophalen',
    submit: 'Huisstijl ophalen',
  },
  stagedTokens: {
    count: 'Aantal',
    nothingFound: 'Geen ontwerpkeuzes gevonden.',
    preview: 'Voorvertoning',
    staged: 'Geselecteerd',
    value: 'Waarde',
  },
  styleGuide: {
    colorSystem: {
      background: 'Achtergrond',
      border: 'Randen en lijnen',
      foreground: 'Voorgrond',
    },
    details: 'Details',
    detailsDialog: {
      copyToClipboard: 'Kopieer naar klembord: ',
      tokenReferenceList: {
        empty: 'Deze token wordt niet gebruikt',
        title: 'Waar wordt deze token gebruikt?',
      },
    },
    reference: 'Referentie',
    referenceTo: 'Referentie naar',
    sample: 'Voorbeeld',
    sections: {
      space: {
        block: {
          title: 'Block',
        },
        column: {
          title: 'Column',
        },
        inline: {
          title: 'Inline',
        },
        row: {
          title: 'Row',
        },
        text: {
          title: 'Text',
        },
      },
      typography: {
        families: {
          title: 'Font families',
        },
        sizes: {
          title: 'Lettergroottes',
        },
      },
    },
    showDetails: 'Toon details',
    tokenName: 'Naam',
    value: 'Waarde',
  },
  themePresetForm: {
    confirm: 'Doorgaan met dit thema',
    submit: 'Thema gebruiken',
    summary: {
      filledFromDefaults: ({ count }: { count: number }) =>
        count === 1
          ? '1 token is aangevuld vanuit het Start-thema:'
          : `${count} tokens zijn aangevuld vanuit het Start-thema:`,
      softIssues: ({ count }: { count: number }) =>
        count === 1
          ? '1 kwaliteitswaarschuwing gevonden (contrast, lettergrootte of regelhoogte)'
          : `${count} kwaliteitswaarschuwingen gevonden (contrast, lettergrootte of regelhoogte)`,
      uploadedTokens: ({ count }: { count: number }) =>
        count === 1 ? '1 token gevonden in je bestand' : `${count} tokens gevonden in je bestand`,
    },
  },
  themeResetDialog: {
    body: 'Weet je zeker dat je alle tokenwaarden wilt terugzetten naar de standaardwaarden? Dit kan niet ongedaan worden gemaakt.',
    cancel: () => t('cancel'),
    confirm: 'Opnieuw beginnen',
    title: 'Opnieuw beginnen',
    triggerText: 'Begin opnieuw',
  },
  tokenDownloadDialog: {
    body: 'Er zijn nog fouten gevonden in je thema. Dit kan leiden tot problemen met leesbaarheid, contrast of consistentie. Wil je de tokens toch downloaden?',
    cancel: () => t('cancel'),
    downloadAnyway: 'Toch downloaden',
    title: 'Thema bevat nog fouten',
    triggerText: 'Thema downloaden (JSON)',
  },
  tokenMinifyForm: {
    submit: 'Verklein thema',
  },
  tokenReuseForm: {
    applySuggestions: {
      submit: 'Suggesties toepassen',
    },
    submit: 'Herbruikbare tokens zoeken',
    suggestions: {
      label: 'Suggesties voor hergebruik',
      notFound: 'Geen suggesties gevonden',
      table: {
        header: {
          suggestedTokenPath: 'Voorgestelde token',
          tokenPath: 'Token',
          tokenValue: 'Waarde',
        },
      },
    },
  },
  tokens: {
    fieldLabels: {
      basis: {
        'border-radius': { label: 'Afgeronde hoeken' },
        'border-width': { label: 'Kader- of lijndikte' },
        color: {
          'accent-1': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#accent-1-accent-2-en-accent-3',
            label: 'Accent 1',
          },
          'accent-2': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#accent-1-accent-2-en-accent-3',
            label: 'Accent 2',
          },
          'accent-3': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#accent-1-accent-2-en-accent-3',
            label: 'Accent 3',
          },
          'action-1': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#action-1-en-action-2',
            label: 'Actie 1',
          },
          'action-2': {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#action-1-en-action-2',
            label: 'Actie 2',
          },
          default: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#default',
            label: 'Standaard',
          },
          disabled: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#disabled',
            label: 'Uitgeschakeld',
          },
          highlight: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#highlight--selected',
            label: 'Markering',
          },
          info: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Info',
          },
          negative: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Negatief',
          },
          positive: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Positief',
          },
          selected: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#highlight--selected',
            label: 'Geselecteerd',
          },
          warning: {
            docs: 'https://nldesignsystem.nl/handboek/huisstijl/basis-tokens/#info-negative-warning-positive',
            label: 'Waarschuwing',
          },
        },
        colors: 'Kleuren',
        space: {
          block: { label: 'Block' },
          column: { label: 'Column' },
          inline: { label: 'Inline' },
          row: { label: 'Row' },
          text: { label: 'Text' },
        },
        spacing: 'Witruimte',
        text: {
          'font-family': {
            default: { label: 'Standaard' },
            monospace: { label: 'Monospace' },
          },
          'font-size': { label: 'Lettergrootte' },
          'font-weight': {
            bold: { label: 'Vet' },
            default: { label: 'Standaard' },
          },
          'line-height': { label: 'Regelhoogte' },
        },
        typography: 'Typografie',
      },
      bodyFont: 'Lopende tekst',
      headingFont: 'Koppen',
    },
    types: {
      color: 'Kleur',
      colors: 'Kleuren',
      fontFamilies: 'Lettertypes',
      fontSize: 'Lettergrootte',
      fontSizes: 'Lettergroottes',
      typography: 'Typografie',
    },
  },
  tokensPresets: {
    placeholder: 'Kies een voorinstelling',
  },
  tokensTable: {
    name: 'Naam',
    actions: 'Acties',
    copy: 'Kopieer',
    example: 'Voorbeeld',
    value: 'Waarde',
  },
  tokenValidationForm: {
    downloadTokens: 'Download thema (JSON)',
    excludeParentKeys: {
      label: 'Dit is een bronbestand (niet gegenereerd door Style Dictionary).',
    },
    fileInput: {
      label: 'Thema toevoegen',
    },
    result: {
      errors: ({ count }: { count: number }) =>
        count === 1 ? 'Helaas, 1 fout gevonden' : `Helaas, ${count} fouten gevonden`,
      label: 'Validatieresultaat',
      noErrors: 'Hoera, geen fouten gevonden!',
    },
    submit: 'Valideer thema',
  },
  unknown: 'Onbekende fout opgetreden',
  validation: {
    error: {
      [ERROR_CODES.FONT_SIZE_NO_REM]: {
        label: 'Lettergrootte moet `rem` gebruiken',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.fontSizeNoRem', { token: issue.referredToken })}.
          ${t('validation.issue.unitValue', { value: issue.actual })}.`;
        },
      },
      [ERROR_CODES.FONT_SIZE_TOO_SMALL]: {
        label: 'Lettergrootte te klein',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.fontSizeTooSmall', { token: issue.referredToken })}.
          ${t('validation.issue.fontSizeValue', { value: issue.actual })}.
          ${t('validation.issue.minimalNeeded', { value: issue.minimum })}.`;
        },
      },
      [ERROR_CODES.INSUFFICIENT_CONTRAST]: {
        label: 'Onvoldoende contrast',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.invalidContrastWith', { token: issue.referredToken })}.
          ${t('validation.issue.contrastValue', { value: formatNumber(issue.actual, 'nl') })}.
          ${t('validation.issue.minimalNeeded', { value: formatNumber(issue.minimum, 'nl') })}.`;
        },
      },
      [ERROR_CODES.INVALID_REF]: {
        label: 'Ongeldige referentie',
        message(issue: ValidationIssue): TemplateResult {
          return html`<p>${issue.path}</p>`;
        },
      },
      [ERROR_CODES.INVALID_TOKEN_VALUE]: {
        label: 'Ongeldige waarde',
        message: (issue: ValidationIssue): string =>
          renderInvalidTokenValue(issue, {
            expected: {
              color: 'Gebruik een kleur, bijvoorbeeld `#1a1a1a` of `rgb(26 26 26)`.',
              dimension: 'Gebruik een getal met `px` of `rem`, bijvoorbeeld `16px` of `1rem`.',
              duration: 'Gebruik een getal met `ms` of `s`, bijvoorbeeld `200ms`.',
              fontFamily: 'Gebruik een of meer lettertypenamen, bijvoorbeeld `Arial, sans-serif`.',
              number: 'Gebruik een getal, bijvoorbeeld `1.5`.',
              shadow:
                'Gebruik een schaduw met afstanden in `px` of `rem` en een kleur, bijvoorbeeld `0px 2px 4px 0px #000000`.',
            },
            fallback: (tokenType) => `Dit is geen geldige ${tokenType}-waarde.`,
            missingUnit: (units) => `Voeg een eenheid toe: ${units}.`,
            or: 'of',
            suggestion: (value) => `Bijvoorbeeld \`${value}\`.`,
            unsupportedUnit: (unit, units) => `De eenheid \`${unit}\` wordt niet ondersteund, gebruik ${units}.`,
          }),
      },
      [ERROR_CODES.LINE_HEIGHT_TOO_SMALL]: {
        label: 'Regelafstand te klein',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.lineHeightTooSmall', { token: issue.referredToken })}.
          ${t('validation.issue.lineHeight', { value: issue.actual })}.
          ${t('validation.issue.minimalNeeded', { value: issue.minimum })}.`;
        },
      },
      [ERROR_CODES.UNEXPECTED_UNIT]: {
        label: 'Onverwachte eenheid',
        message: (issue: ValidationIssue): TemplateResult => {
          return html` ${t('validation.issue.unexpectedUnit', { token: issue.referredToken })}.`;
        },
      },
      unknown: {
        label: 'Onbekende fout',
        message: 'Onbekende fout. Voer een geldige waarde in',
      },
    },
    group: {
      affectedTokens: ({ count }: { count: number }): string =>
        count === 1 ? '1 gerelateerde fout' : `${count} gerelateerde fouten`,
    },
    issue: {
      contrastValue: 'Contrast: {{value}}',
      fontSizeNoRem: ({ token }: { token: string }) => {
        const guidelinesLink = html`<a
          class="nl-link"
          href="https://nldesignsystem.nl/richtlijnen/stijl/typografie/voorkeur"
          target="_blank"
          >Bekijk richtlijnen</a
        >`;
        if (!token) {
          return html`Lettergrootte gebruikt geen \`rem\`. ${guidelinesLink}`;
        }

        return html`Lettergrootte gebruikt geen \`rem\` in <strong>${token}</strong>. ${guidelinesLink}`;
      },
      fontSizeTooSmall: ({ token }: { token: string }) => {
        const guidelinesLink = html`<a
          class="nl-link"
          href="https://nldesignsystem.nl/richtlijnen/stijl/typografie/lettergrootte"
          target="_blank"
          >Bekijk richtlijnen</a
        >`;
        if (!token) return html`Lettergrootte is te klein. ${guidelinesLink}`;

        return html`Lettergrootte is te klein in <strong>${token}</strong>. ${guidelinesLink}`;
      },
      fontSizeValue: 'Lettergrootte: {{value}}',
      invalidContrastWith: ({ token }: { token: string }) => {
        if (!token) return html`Onvoldoende contrast`;

        return html`Onvoldoende contrast met ${renderToken(token)}`;
      },
      lineHeight: 'Regelafstand: {{value}}',
      lineHeightTooSmall: ({ token }: { token: string }) => {
        const guidelinesLink = html`<a
          class="nl-link"
          href="https://nldesignsystem.nl/richtlijnen/stijl/typografie/regelafstand/#zorg-voor-een-comfortabele-regelafstand"
          target="_blank"
          >Bekijk richtlijnen</a
        >`;
        if (!token) return html`Regelafstand is te klein. ${guidelinesLink}`;

        return html`Regelafstand is te klein in <strong>${token}</strong>. ${guidelinesLink}`;
      },
      minimalNeeded: ({ value }: { value: string }) => html`Minimaal vereist: ${value}`,
      unexpectedUnit: 'Onverwachte eenheid. Gebruik alleen nummers',
      unitValue: 'Gebruikte eenheid: `{{value}}`',
    },
  },
  wizard: {
    stepForm: {
      errorNoToken: 'Error: geen token op pad {{path}}, zorg dat er een token bestaat op dit pad.',
      foundScrapedValues: 'Gevonden waardes op website',
      foundThemeValues: 'Voorgestelde waardes',
      noRecommendations: 'Geen aanbevelingen om te tonen.',
      sample: {
        heading: 'Voorbeeld van een koptekst.',
        paragraph: 'Voorbeeld van een tekst. Op brute wijze ving de schooljuf de quasi-kalme lynx.',
        preview: {
          alert: {
            error: {
              heading: 'Voorbeeld: er ging iets fout',
            },
            info: {
              heading: 'Voorbeeld: ter informatie',
            },
            paragraph:
              'Dit is een voorbeeldtekst die een gebruiker zou kunnen zien. Eventueel zouden we deze tekst kunnen aanvullen om meer ruimte in te nemen.',
            positive: {
              heading: 'Voorbeeld: het is gelukt',
            },
            warning: {
              heading: 'Voorbeeld: let op',
            },
          },
          button: 'Klik mij!',
          link: {
            linkText: 'een link',
            prefix: 'Voorbeeldtekst met',
            suffix: 'die je kunt aanklikken.',
          },
        },
      },
      showFewerTokens: 'Toon minder opties',
      showMoreTokens: 'Toon meer opties ({{tokenCount}})',
    },
    taskNavigation: {
      done: 'Taak afgerond',
      navigateTo: 'Navigeer naar ‘{{item}}’',
    },
    validationDrawer: {
      noChanges: {
        label: 'Niets is veranderd',
        message: 'Je hebt nog geen wijzigingen aan je thema gedaan.',
      },
      noIssues: {
        label: 'Goed bezig!',
        message: 'Je thema ziet er goed uit.',
      },
      title: 'Fouten, waarschuwingen of tips',
      toggle: 'Toon toegankelijkheidsmeldingen',
    },
  },
} satisfies typeof en;
