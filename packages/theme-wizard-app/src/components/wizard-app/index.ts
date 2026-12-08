import { provide } from '@lit/context';
import { ClippyTokenCombobox } from '@nl-design-system-community/clippy-components/clippy-token-combobox';
import { EXTENSION_TOKEN_ID, type ScrapedDesignToken } from '@nl-design-system-community/css-scraper';
import {
  EXTENSION_COLORSCALE_SEED,
  EXTENSION_TOKEN_STAGED,
  getExtension,
  dimensionToPx,
  MIN_FONT_SIZE_PX,
} from '@nl-design-system-community/design-tokens-schema';
import { defineCustomElements } from '@utrecht/web-component-library-stencil/loader/index.js';
import { dequal } from 'dequal';
import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import type { StagedDesignToken } from '../../utils/types';
import { completedStepsContext } from '../../contexts/completed-steps';
import { scrapedTokensContext } from '../../contexts/scraped-tokens';
import { themeContext } from '../../contexts/theme';
import PersistentStorage from '../../lib/PersistentStorage';
import Theme from '../../lib/Theme';
import {
  APPLY_TOKEN_PRESET_EVENT,
  SET_THEME_TOKENS_EVENT,
  STAGE_SCRAPED_TOKEN_EVENT,
  STEPS_COMPLETED_EVENT,
  UPDATE_DESIGN_TOKENS_EVENT,
  type ApplyTokenPresetEvent,
  type SetThemeTokensEvent,
  type StageScrapedTokenEvent,
  type StepsCompletedEvent,
  type SubmitSaveTokenFormEvent,
} from '../../utils/events';
import { WizardScraper } from '../wizard-scraper';
import componentStyles from './styles';

const tag = 'theme-wizard-app';

export type ThemeUpdateEvent = CustomEvent<{ theme: Theme }>;

declare global {
  interface DocumentEventMap {
    'theme-update': ThemeUpdateEvent;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    [tag]: WizardApp;
  }
}

@customElement(tag)
export class WizardApp extends LitElement {
  static override readonly styles = componentStyles;

  readonly #themeStorage = new PersistentStorage({
    onChange: () => {
      const tokens = this.#themeStorage.getJSON();
      this.theme.load(tokens);
      this.#forceUpdateTokens();
    },
    prefix: 'theme-wizard',
  });
  readonly #theme = new Theme();

  @provide({ context: themeContext })
  @state()
  theme: Theme = this.#theme;

  readonly #scrapedTokensStorage = new PersistentStorage({
    onChange: () => {
      const tokens = this.#scrapedTokensStorage.getJSON();
      this.scrapedTokens = tokens;
    },
    prefix: 'scraped-tokens',
  });

  @provide({ context: scrapedTokensContext })
  @state()
  scrapedTokens: StagedDesignToken[] = [];

  readonly #completedStepsStorage = new PersistentStorage({
    onChange: () => {
      this.completedSteps = this.#completedStepsStorage.getJSON() ?? [];
    },
    prefix: 'wizard-steps',
  });

  @provide({ context: completedStepsContext })
  @state()
  completedSteps: string[] = [];

  override connectedCallback() {
    super.connectedCallback();
    defineCustomElements();

    const previousThemeTokens = this.#themeStorage.getJSON();
    if (previousThemeTokens) {
      this.theme.load(previousThemeTokens);
    }

    const previousScrapedTokens = this.#scrapedTokensStorage.getJSON();
    if (previousScrapedTokens) {
      this.scrapedTokens = previousScrapedTokens;
    }

    const previousCompletedSteps = this.#completedStepsStorage.getJSON();
    if (Array.isArray(previousCompletedSteps)) {
      this.completedSteps = previousCompletedSteps;
    }

    this.addEventListener('wizard-scraper-done', this.#handleScrapeDone);
    this.addEventListener(UPDATE_DESIGN_TOKENS_EVENT, this.#handleUpdateTokens);
    this.addEventListener(APPLY_TOKEN_PRESET_EVENT, this.#handleApplyTokenPreset);
    this.addEventListener(SET_THEME_TOKENS_EVENT, this.#handleSetThemeTokens);
    this.addEventListener(STEPS_COMPLETED_EVENT, this.#handleStepsCompleted);
    this.addEventListener(STAGE_SCRAPED_TOKEN_EVENT, this.#handleStageScrapedToken);
    this.addEventListener('change', this.#handleTokenChange);
    this.addEventListener('reset', this.#handleReset);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('wizard-scraper-done', this.#handleScrapeDone);
    this.removeEventListener(UPDATE_DESIGN_TOKENS_EVENT, this.#handleUpdateTokens);
    this.removeEventListener(APPLY_TOKEN_PRESET_EVENT, this.#handleApplyTokenPreset);
    this.removeEventListener(SET_THEME_TOKENS_EVENT, this.#handleSetThemeTokens);
    this.removeEventListener(STEPS_COMPLETED_EVENT, this.#handleStepsCompleted);
    this.removeEventListener(STAGE_SCRAPED_TOKEN_EVENT, this.#handleStageScrapedToken);
    this.removeEventListener('change', this.#handleTokenChange);
    this.removeEventListener('reset', this.#handleReset);
  }

  /**
   * @description Lit context only detects reference changes, not nested properties. New instance triggers updates; preserved stylesheet keeps preview styling of preview intact.
   */
  readonly #forceUpdateTokens = () => {
    this.theme = this.theme.clone();
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent('theme-update', { bubbles: true, detail: { theme: this.theme } }));
  };

  // Propagates theme changes to consumers and persists them
  readonly #commitTheme = () => {
    this.#forceUpdateTokens();
    this.#themeStorage.setJSON(this.theme.tokens);
  };

  readonly #handleUpdateTokens = (event: Event) => {
    const { detail } = event as SubmitSaveTokenFormEvent;
    this.theme.updateMany(detail.tokens);
    for (const { groupPath, seed } of detail.groupSeeds ?? []) {
      this.theme.setGroupExtension(groupPath, EXTENSION_COLORSCALE_SEED, seed);
    }
    this.#commitTheme();
  };

  readonly #handleApplyTokenPreset = (event: Event) => {
    const { detail } = event as ApplyTokenPresetEvent;
    this.theme.applyTokens(detail.tokens);
    this.#commitTheme();
  };

  readonly #handleScrapeDone = (event: Event) => {
    if (!(event.target instanceof WizardScraper)) return;
    const { result } = (event as CustomEvent<{ result: ScrapedDesignToken[] }>).detail;

    this.scrapedTokens = result
      // Skip colors with transparency
      .filter((token) => {
        if (token.$type === 'color' && token.$value.alpha !== undefined && token.$value.alpha < 1) {
          return false;
        }
        return true;
      })
      // Skip font-sizes that are abviously too small (below 75% of minimum font-size)
      .filter((token) => {
        if (token.$type === 'dimension' && dimensionToPx(token.$value).value < MIN_FONT_SIZE_PX * 0.75) {
          return false;
        }
        return true;
      })
      // Deduplicate font-family tokens that start with the same name, keeping the token with the longest stack
      .reduce<ScrapedDesignToken[]>((tokens, token) => {
        if (token.$type !== 'fontFamily') {
          tokens.push(token);
          return tokens;
        }
        const index = tokens.findIndex(
          (existing) => existing.$type === 'fontFamily' && existing.$value[0] === token.$value[0],
        );
        const existing = tokens[index];
        if (index === -1) {
          tokens.push(token);
        } else if (existing.$type === 'fontFamily' && token.$value.length > existing.$value.length) {
          tokens[index] = token;
        }
        return tokens;
      }, [])
      .filter((token) => {
        if (token.$type === 'fontFamily') {
          const first = token.$value.at(0)?.toLowerCase();
          // Don't try to suggest a comon artefact of `font: 0/0 a;`
          if (first === 'a') {
            return false;
          }
          // Avoid suggesting Font Awesome
          if (first?.includes('font awesome') || first?.includes('fontawesome')) {
            return false;
          }
        }
        return true;
      })
      // Add $extension to mark token as scraped
      .map((token) => ({
        ...token,
        $extensions: {
          ...token.$extensions,
          [EXTENSION_TOKEN_STAGED]: true,
        },
      }));
    this.#scrapedTokensStorage.setJSON(this.scrapedTokens);
    this.dispatchEvent(new Event('scrape-success'));
  };

  readonly #handleStageScrapedToken = (event: Event) => {
    const { detail } = event as StageScrapedTokenEvent;
    this.scrapedTokens = this.scrapedTokens.map((token) => {
      if (getExtension(token, EXTENSION_TOKEN_ID) !== detail.id) {
        return token;
      }
      return { ...token, $extensions: { ...token.$extensions, [EXTENSION_TOKEN_STAGED]: detail.staged } };
    });
    this.#scrapedTokensStorage.setJSON(this.scrapedTokens);
  };

  readonly #handleSetThemeTokens = (event: Event) => {
    const { detail } = event as SetThemeTokensEvent;
    this.theme.load(detail.tokens);
    this.#commitTheme();
    this.dispatchEvent(new Event('theme-upload'));
  };

  readonly #handleStepsCompleted = (event: Event) => {
    const { detail } = event as StepsCompletedEvent;
    const completedSteps = [...new Set([...this.completedSteps, ...detail.paths])];
    if (completedSteps.length === this.completedSteps.length) {
      return;
    }
    this.completedSteps = completedSteps;
    this.#completedStepsStorage.setJSON(this.completedSteps);
  };

  readonly #handleReset = () => {
    this.theme.reset();
    this.#commitTheme();
    this.scrapedTokens = [];
    this.#scrapedTokensStorage.removeJSON();
    this.completedSteps = [];
    this.#completedStepsStorage.removeJSON();
    this.dispatchEvent(new Event('theme-reset'));
  };

  /**
   * @deprecated Use `this.handleUpdateTokens()` instead in the future.
   * This implies that all token changes should become `SubmitSaveTokenFormEvent` events.
   */
  readonly #handleTokenChange = async (event: Event) => {
    const target = event.composedPath().shift(); // @see https://lit.dev/docs/components/events/#shadowdom-retargeting

    let value;
    if (target instanceof ClippyTokenCombobox) {
      value = target.value?.$value;
    } else {
      return;
    }
    // Skip the costly update when the value did not actually change
    if (dequal(this.theme.at(target.name)?.$value, value)) {
      return;
    }
    this.theme.updateAt(target.name, value);
    this.#commitTheme();
  };

  override render() {
    return html`<slot></slot>`;
  }
}
