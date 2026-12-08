import type { ScrapedDesignToken } from '@nl-design-system-community/css-scraper';

const DEFAULT_SCRAPER_URL = '';
const TOKEN_ENDPOINT = '/api/v1/css-design-tokens';

export default class Scraper {
  readonly #scraperUrl: URL;
  readonly #requestTokenUrl: URL;

  constructor(scraperURL = DEFAULT_SCRAPER_URL) {
    this.#scraperUrl = new URL(scraperURL);
    this.#requestTokenUrl = new URL(TOKEN_ENDPOINT, this.#scraperUrl);
  }

  async #get(endpoint: URL, url: URL) {
    endpoint.searchParams.set('url', url.toString());
    return fetch(endpoint);
  }

  async getTokens(url: URL): Promise<ScrapedDesignToken[]> {
    const response = await this.#get(this.#requestTokenUrl, url);
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw Object.assign(new Error('Scraping design tokens failed'), {
        errors: body.errors ?? [],
      });
    }
    return response.json();
  }
}
