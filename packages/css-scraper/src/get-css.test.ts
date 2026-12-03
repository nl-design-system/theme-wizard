import { expect, describe, vi, beforeEach, Mock, it } from 'vitest';
import { ForbiddenError, NotFoundError, ConnectionRefusedError, InvalidUrlError, TimeoutError } from './errors';
import {
  getCssFromHtml,
  getImportUrls,
  getCssFile,
  getCssResources,
  getCss,
  getDesignTokens,
  USER_AGENT,
} from './get-css';

const CSS_FILE_REPONSE_MOCK = {
  headers: new Headers({ 'Content-Type': 'text/css' }),
  ok: true,
  status: 200,
  text: async () => 'a { color: blue; }',
};

describe('getCssResources', () => {
  globalThis.fetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('get a CSS file directly (no further scraping', async () => {
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);
    const result = await getCssResources('https://example.com/style.css');
    expect(result).toEqual([
      {
        css: 'a { color: blue; }',
        href: 'https://example.com/style.css',
        type: 'file',
      },
    ]);
  });

  it('get remote CSS referenced in a <link> tag', async () => {
    // Mock the HTML request
    const mockHtml = `
      <html>
        <head>
          <link rel="stylesheet" href="https://example.com/style.css">
        </head>
      </html>
    `;
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/html' }),
      ok: true,
      status: 200,
      text: async () => mockHtml,
    });

    // Mock the CSS request
    const mockCss = 'a { color: blue; }';
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);

    const result = await getCssResources('https://example.com');
    expect(result).toEqual([
      {
        css: mockCss,
        href: 'https://example.com/style.css',
        media: undefined,
        rel: 'stylesheet',
        type: 'link',
        url: 'https://example.com/style.css',
      },
    ]);
  });

  it('get embedded CSS from a <style> tag', async () => {
    // Mock the HTML request
    const mockCss = 'a { color: blue; }';
    const mockHtml = `
      <html>
        <head>
          <style>${mockCss}</style>
        </head>
      </html>
    `;
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/html' }),
      ok: true,
      status: 200,
      text: async () => mockHtml,
    });

    const result = await getCssResources('https://example.com');
    expect(result).toEqual([
      {
        css: mockCss,
        type: 'style',
        url: 'https://example.com/',
      },
    ]);
  });

  it('deep-fetch CSS from an @import rule', async () => {
    // Mock the HTML request
    const mockCss = '@import url("./fonts.css");';
    const mockHtml = `
      <html>
        <head>
          <style>${mockCss}</style>
        </head>
      </html>
    `;
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/html' }),
      ok: true,
      status: 200,
      text: async () => mockHtml,
    });

    // Mock the CSS request
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);

    const result = await getCssResources('https://example.com');
    expect(result).toEqual([
      {
        css: mockCss,
        type: 'style',
        url: 'https://example.com/',
      },
      {
        css: 'a { color: blue; }',
        href: './fonts.css',
        type: 'import',
        url: './fonts.css',
      },
    ]);
  });

  it('fetch CSS from a remote source with relative path and <base> element in the HTML', async () => {
    // Mock the HTML request
    const mockHtml = `
      <html>
        <head>
          <link rel="stylesheet" href="./style.css">
          <base href="https://example.com">
        </head>
      </html>
    `;
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/html' }),
      ok: true,
      status: 200,
      text: async () => mockHtml,
    });

    // Mock the CSS request
    const mockCss = 'a { color: blue; }';
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);

    const result = await getCssResources('https://example.com/very/deep/path/to/page');
    expect(result).toEqual([
      {
        css: mockCss,
        href: './style.css',
        media: undefined,
        rel: 'stylesheet',
        type: 'link',
        url: 'https://example.com/style.css',
      },
    ]);
  });

  it('strips wyback machine toolbar', async () => {
    // Mock the HTML request
    const mockCss = 'html { color: green; }';
    const mockHtml = `
      <!doctype>
      <html>
        <head><script type="text/javascript">
          __wm.init("https://web.archive.org/web");
          __wm.wombat("https://www.projectwallace.com/","20250307010338","https://web.archive.org/","web","https://web-static.archive.org/_static/",
                  "1741309418");
          </script>
          <link rel="stylesheet" type="text/css" href="https://web-static.archive.org/_static/css/banner-styles.css?v=p7PEIJWi" />
          <link rel="stylesheet" type="text/css" href="https://web-static.archive.org/_static/css/iconochive.css?v=3PDvdIFv" />
          <!-- End Wayback Rewrite JS Include -->
          <title>Hello World</title>
        </head>
        <body><!-- BEGIN WAYBACK TOOLBAR INSERT -->

          EVERYTHING IN BETWEEN HERE WILL BE REMOVED

          <script>console.log('test');</script>
          <style>${mockCss}</style>

          <!-- END WAYBACK TOOLBAR INSERT -->

          <h1>Hello World</h1>
          <style>${mockCss}</style>
        </body>
      </html>
    `;
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/html' }),
      ok: true,
      status: 200,
      text: async () => mockHtml,
    });

    const result = await getCssResources('https://web.archive.org/web/20250311183954/https://example.com/');
    expect(result).toEqual([
      {
        css: mockCss,
        type: 'style',
        url: 'https://web.archive.org/web/20250311183954/https://example.com/',
      },
    ]);
  });

  describe('errors', () => {
    it('InvalidUrlError', async () => {
      await expect(getCssResources('')).rejects.toThrow(InvalidUrlError);
    });

    it('NotFoundError', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });
      await expect(getCssResources('http://example.com')).rejects.toThrow(NotFoundError);
    });

    it('ForbiddenError', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      });
      await expect(getCssResources('http://example.com')).rejects.toThrow(ForbiddenError);
    });

    it('ConnectionRefusedError', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'fetch failed',
      });
      await expect(getCssResources('http://example.com')).rejects.toThrow(ConnectionRefusedError);
    });

    it('ConnectionRefusedError (localhost)', async () => {
      (fetch as Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'fetch failed',
      });
      await expect(getCssResources('http://localhost:8080')).rejects.toThrow(ConnectionRefusedError);
    });

    it('TimeoutError', async () => {
      (fetch as Mock).mockRejectedValueOnce(new DOMException('signal timed out', 'TimeoutError'));
      await expect(getCssResources('http://example.com/style.css', { timeout: 0 })).rejects.toThrow(TimeoutError);
    });

    it('returns [] when fetch throws a non-Error', async () => {
      (fetch as Mock).mockRejectedValueOnce('network failure');
      const result = await getCssResources('http://example.com');
      expect(result).toEqual([]);
    });

    it('returns [] when fetch throws an Error with unrecognized message', async () => {
      (fetch as Mock).mockRejectedValueOnce(new Error('503 Service Unavailable'));
      const result = await getCssResources('http://example.com');
      expect(result).toEqual([]);
    });
  });
});

describe('getCss', () => {
  globalThis.fetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('concatenates resources', async () => {
    const mockCss = 'a { color: blue; }';
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);
    const result = await getCss('example.com/style.css');
    expect(result).toBe(mockCss);
  });

  it('accepts custom user agent option', async () => {
    const mockCss = 'body { margin: 0; }';
    const customUserAgent = 'Custom Bot/1.0';
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/css' }),
      ok: true,
      status: 200,
      text: async () => mockCss,
    });

    await getCss('https://example.com/style.css', { userAgent: customUserAgent });

    const callArgs = (fetch as Mock).mock.calls[0];
    expect((callArgs[0] as URL).href).toBe('https://example.com/style.css');
    expect((callArgs[1].headers as Headers).get('User-Agent')).toBe(customUserAgent);
  });

  it('accepts custom timeout option', async () => {
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);
    await getCss('https://example.com/style.css', { timeout: 5000 });
    expect(fetch).toHaveBeenCalled();
  });

  it('custom timeout with TimeoutError', async () => {
    (fetch as Mock).mockRejectedValueOnce(new DOMException('signal timed out', 'TimeoutError'));
    await expect(getCss('http://example.com/style.css', { timeout: 0 })).rejects.toThrow(TimeoutError);
  });

  it('accepts both custom user agent and timeout options', async () => {
    const mockCss = 'body { color: red; }';
    const customUserAgent = 'My Custom Bot/2.0';
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/css' }),
      ok: true,
      status: 200,
      text: async () => mockCss,
    });

    await getCss('https://example.com/style.css', {
      timeout: 3000,
      userAgent: customUserAgent,
    });

    const callArgs = (fetch as Mock).mock.calls[0];
    expect((callArgs[0] as URL).href).toBe('https://example.com/style.css');
    expect((callArgs[1].headers as Headers).get('User-Agent')).toBe(customUserAgent);
  });

  it('uses default user agent when no custom option is provided', async () => {
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);
    await getCss('https://example.com/style.css');

    const callArgs = (fetch as Mock).mock.calls[0];
    expect((callArgs[0] as URL).href).toBe('https://example.com/style.css');
    expect((callArgs[1].headers as Headers).get('User-Agent')).toBe('NL Design System CSS Scraper/1.0');
  });

  it('respects custom user agent in linked stylesheets', async () => {
    const customUserAgent = 'Custom Agent/1.0';
    const mockHtml = `
      <html>
        <head>
          <link rel="stylesheet" href="https://example.com/style.css">
        </head>
      </html>
    `;
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/html' }),
      ok: true,
      status: 200,
      text: async () => mockHtml,
    });

    const mockCss = 'a { color: blue; }';
    (fetch as Mock).mockResolvedValueOnce({
      headers: new Headers({ 'Content-Type': 'text/css' }),
      ok: true,
      status: 200,
      text: async () => mockCss,
    });

    await getCss('https://example.com', { userAgent: customUserAgent });

    // First call should be the HTML fetch with custom user agent
    const firstCall = (fetch as Mock).mock.calls[0];
    expect((firstCall[1].headers as Headers).get('User-Agent')).toBe(customUserAgent);

    // Second call should be the CSS file fetch with custom user agent
    const secondCall = (fetch as Mock).mock.calls[1];
    expect((secondCall[1].headers as Headers).get('User-Agent')).toBe(customUserAgent);
  });

  it('passes extraHeaders to fetch', async () => {
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);
    await getCss('https://example.com/style.css', { extraHeaders: { 'X-Custom': 'value' } });
    const callArgs = (fetch as Mock).mock.calls[0];
    expect((callArgs[1].headers as Headers).get('X-Custom')).toBe('value');
  });

  it('extraHeaders User-Agent overrides deprecated userAgent option', async () => {
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);
    await getCss('https://example.com/style.css', {
      extraHeaders: { 'User-Agent': 'New Agent/2.0' },
      userAgent: 'Old Agent/1.0',
    });
    const callArgs = (fetch as Mock).mock.calls[0];
    expect((callArgs[1].headers as Headers).get('User-Agent')).toBe('New Agent/2.0');
  });

  it('accepts a Headers instance as extraHeaders', async () => {
    (fetch as Mock).mockResolvedValueOnce(CSS_FILE_REPONSE_MOCK);
    await getCss('https://example.com/style.css', { extraHeaders: new Headers({ 'X-Token': 'abc' }) });
    const callArgs = (fetch as Mock).mock.calls[0];
    expect((callArgs[1].headers as Headers).get('X-Token')).toBe('abc');
  });
});

describe('getCssFromHtml', () => {
  describe('<style> tags', () => {
    it('single style element', () => {
      const html = `
        <style>.my-css { color: red; }</style>
      `;
      expect(getCssFromHtml(html, 'example.com')).toEqual([
        {
          css: '.my-css { color: red; }',
          type: 'style',
          url: 'example.com',
        },
      ]);
    });

    it('multiple style elements', () => {
      const html = `
        <style>.my-css { color: red; }</style>
        <p>Hello world</p>
        <style>.my-css { background: green; }</style>
      `;
      expect(getCssFromHtml(html, 'example.com')).toEqual([
        {
          css: '.my-css { color: red; }',
          type: 'style',
          url: 'example.com',
        },
        {
          css: '.my-css { background: green; }',
          type: 'style',
          url: 'example.com',
        },
      ]);
    });

    it('empty style tag', () => {
      const html = '<style></style>';
      expect(getCssFromHtml(html, 'example.com')).toEqual([]);
    });

    it('empty style tag with whitespace', () => {
      const html = '<style> </style>';
      expect(getCssFromHtml(html, 'example.com')).toEqual([]);
    });
  });

  describe('<link> tags', () => {
    // Tets matrix:
    // - href: absolute | relative | base64-encoded
    // - <base> element present: yes | no
    // - media: null | string
    // - rel: stylesheet | alternate stylesheet | etc
    it('rel=stylesheet href=absolute', () => {
      expect(
        getCssFromHtml('<link rel="stylesheet" href="https://example.com/style.css">', 'https://example.com'),
      ).toEqual([
        {
          css: undefined,
          href: 'https://example.com/style.css',
          media: undefined,
          rel: 'stylesheet',
          type: 'link',
          url: 'https://example.com/style.css',
        },
      ]);
    });

    it('rel="stylesheet alternate"', () => {
      expect(
        getCssFromHtml('<link rel="stylesheet alternate" href="https://example.com/style.css">', 'https://example.com'),
      ).toEqual([
        {
          css: undefined,
          href: 'https://example.com/style.css',
          media: undefined,
          rel: 'stylesheet alternate',
          type: 'link',
          url: 'https://example.com/style.css',
        },
      ]);
    });

    it('rel="stylesheet media=(prefers-color-scheme: dark)"', () => {
      expect(
        getCssFromHtml(
          '<link rel="stylesheet" href="https://example.com/style.css" media="(prefers-color-scheme: dark)">',
          'https://example.com',
        ),
      ).toEqual([
        {
          css: undefined,
          href: 'https://example.com/style.css',
          media: '(prefers-color-scheme: dark)',
          rel: 'stylesheet',
          type: 'link',
          url: 'https://example.com/style.css',
        },
      ]);
    });

    describe('relative URLs', () => {
      it('rel=stylesheet href=./style.css', () => {
        expect(getCssFromHtml('<link rel="stylesheet" href="./style.css">', 'https://example.com')).toEqual([
          {
            css: undefined,
            href: './style.css',
            media: undefined,
            rel: 'stylesheet',
            type: 'link',
            url: 'https://example.com/style.css',
          },
        ]);
      });

      it('rel=stylesheet href=../../style.css', () => {
        expect(
          getCssFromHtml('<link rel="stylesheet" href="../../style.css">', 'https://example.com/blog/post'),
        ).toEqual([
          {
            css: undefined,
            href: '../../style.css',
            media: undefined,
            rel: 'stylesheet',
            type: 'link',
            url: 'https://example.com/style.css',
          },
        ]);
      });
    });

    it('handles base64 encoded hrefs', () => {
      const expectedCss = 'test {}';
      const href = `data:text/css;base64,${btoa(expectedCss)}`;
      const html = `<link rel="stylesheet" href="${href}">`;
      expect(getCssFromHtml(html, 'example.com')).toEqual([
        {
          css: expectedCss,
          href: href,
          media: undefined,
          rel: 'stylesheet',
          type: 'link',
          url: href,
        },
      ]);
    });
  });

  describe('inline `style=".." attributes', () => {
    it('a single element with a style attribute', () => {
      const html = '<p style="font-size: 20px; font-weight: bold;">I am h1</p>';
      expect(getCssFromHtml(html, 'example.com')).toEqual([
        {
          css: ':where([css-scraper-inline-styles]) { font-size: 20px; font-weight: bold; }',
          type: 'inline',
          url: 'example.com',
        },
      ]);
    });

    it('multiple elements with a style attribute', () => {
      const html = `
        <p style="font-size: 20px;">I am h1</p>
        <marquee style="animation-duration: 60s;">WHIEEEEE</marquee>
      `;
      expect(getCssFromHtml(html, 'example.com')).toEqual([
        {
          css: ':where([css-scraper-inline-styles]) { font-size: 20px;animation-duration: 60s; }',
          type: 'inline',
          url: 'example.com',
        },
      ]);
    });

    it('missing trailing ;', () => {
      const html = `
        <p style="font-size: 20px">I am h1</p>
        <marquee style="animation-duration: 60s;">WHIEEEEE</marquee>
      `;
      expect(getCssFromHtml(html, 'example.com')).toEqual([
        {
          css: ':where([css-scraper-inline-styles]) { font-size: 20px;animation-duration: 60s; }',
          type: 'inline',
          url: 'example.com',
        },
      ]);
    });

    it('empty attribute', () => {
      const html = '<p style="">test</p>';
      expect(getCssFromHtml(html, 'example.com')).toEqual([]);
    });

    it('attribute with whitespace only', () => {
      const html = '<p style="  ">test</p>';
      expect(getCssFromHtml(html, 'example.com')).toEqual([]);
    });
  });
});

describe('getImportUrls', () => {
  describe('1 @import', () => {
    it('no url(), single quotes', () => {
      expect(getImportUrls("@import 'test.css';")).toEqual(['test.css']);
    });

    it('no url(), double quotes', () => {
      expect(getImportUrls('@import "test.css";')).toEqual(['test.css']);
    });

    it('url() w/o quotes', () => {
      expect(getImportUrls('@import url(test.css);')).toEqual(['test.css']);
    });

    it('url() w/ single quotes', () => {
      expect(getImportUrls("@import url('test.css');")).toEqual(['test.css']);
    });

    it('url() w/ double quotes', () => {
      expect(getImportUrls('@import url("test.css");')).toEqual(['test.css']);
    });
  });

  it('multiple @imports', () => {
    // examples from https://developer.mozilla.org/en-US/docs/Web/CSS/@import#examples
    const css = `
      @import "custom.css";
      @import url("chrome://communicator/skin/");
      @import "fine-print.css" print;
      @import "bluish.css" print, screen;
      @import "common.css" screen;
      @import "landscape.css" screen and (orientation: landscape);
    `;
    expect(getImportUrls(css)).toEqual([
      'custom.css',
      'chrome://communicator/skin/',
      'fine-print.css',
      'bluish.css',
      'common.css',
      'landscape.css',
    ]);
  });

  it('multiple consecutive (minified) @imports', () => {
    const css = '@import "custom1.css";@import "custom2.css";';
    expect(getImportUrls(css)).toEqual(['custom1.css', 'custom2.css']);
  });

  describe('with layer()', () => {
    it('@import with layer', () => {
      expect(getImportUrls('@import url("test.css") layer;')).toEqual(['test.css']);
    });

    it('@import url() layer(test)', () => {
      expect(getImportUrls('@import url("test.css") layer(test);')).toEqual(['test.css']);
    });

    it('@import url() layer(test.me.nested)', () => {
      expect(getImportUrls('@import url("test.css") layer(test.me.nested);')).toEqual(['test.css']);
    });
  });

  describe('with supports()', () => {
    it('@import url("test.css") supports(display: grid);', () => {
      expect(getImportUrls('@import url("test.css") supports(display: grid);')).toEqual(['test.css']);
    });
  });

  describe('with @media', () => {
    it('@import url("test.css") (min-width: 1000px);', () => {
      expect(getImportUrls('@import url("test.css") (min-width: 1000px);')).toEqual(['test.css']);
    });
  });

  describe('kitchen sink', () => {
    const imports = [
      '@import "test.css" layer supports(display: grid) (min-width: 30em);',
      '@import "test.css" layer() supports(display: grid) (min-width: 30em);',
      '@import "test.css" layer(test) supports(display: grid) (min-width: 30em);',
      '@import "test.css" layer(test.nested.layers) supports(display: grid) (min-width: 30em);',
      '@import "test.css" screen and (orientation: landscape);',
      '@import "test.css" supports(display: grid) screen and (width <= 400px);',
      '@import "test.css" supports((not (display: grid)) and (display: flex)) screen and (width <= 400px);',
      '@import "test.css" supports((selector(h2 > p)) and (font-tech(color-COLRv1)));',
    ];

    it.each(imports)('%s', (imprt) => {
      expect(getImportUrls(imprt)).toEqual(['test.css']);
    });
  });

  it('skips @import with a null URL value (unterminated string)', () => {
    expect(getImportUrls('@import url("unterminated)')).toEqual([]);
  });

  describe('invalid CSS cases that we do not care about', () => {
    it('@import declared after a ruleset', () => {
      const css = `
        * {
          margin: 0;
          padding: 0;
        }
        /* more styles */
        @import "my-imported-styles.css";
      `;
      expect(getImportUrls(css)).toEqual(['my-imported-styles.css']);
    });

    it('nested @import in a conditional at-rule', () => {
      const css = `
        @media (max-width: 0) {
          @import url('test1.css');
        }

        @supports (display: grid) {
          @import url('test2.css');
        }
      `;
      expect(getImportUrls(css)).toEqual(['test1.css', 'test2.css']);
    });
  });
});

describe('getCssFile', () => {
  globalThis.fetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches CSS content successfully', async () => {
    const mockResponse = 'body { margin: 0; }';
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      text: async () => mockResponse,
    });

    const controller = new AbortController();
    const result = await getCssFile('http://example.com/style.css', controller.signal);
    const callArgs = (fetch as Mock).mock.calls[0];
    const headers = callArgs[1].headers as Headers;
    expect(headers.get('Accept')).toBe('text/css,*/*;q=0.1');
    expect(headers.get('User-Agent')).toBe('NL Design System CSS Scraper/1.0');
    expect(result).toEqual(mockResponse);
  });

  it('returns an empty string when the request fails', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: false,
    });

    const controller = new AbortController();
    const result = await getCssFile('http://example.com/style.css', controller.signal);
    expect(result).toEqual('');
  });

  it('returns an empty string when the request is aborted', async () => {
    (fetch as Mock).mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'));

    const controller = new AbortController();
    controller.abort();

    const result = await getCssFile('http://example.com/style.css', controller.signal);
    expect(result).toEqual('');
  });

  it('sends extraHeaders in the request', async () => {
    (fetch as Mock).mockResolvedValueOnce({ ok: true, text: async () => '' });
    const controller = new AbortController();
    await getCssFile('http://example.com/style.css', controller.signal, USER_AGENT, { 'X-Custom': 'value' });
    const headers = (fetch as Mock).mock.calls[0][1].headers as Headers;
    expect(headers.get('X-Custom')).toBe('value');
  });
});

describe('getDesignTokens', () => {
  it('formats css into design tokens', () => {
    const mockCss = `
      a {
        color: blue;
        font-size: 16px;
        font-family: Arial, system-ui, sans-serif;
      }
    `;
    const result = getDesignTokens(mockCss);
    expect(result).toEqual([
      {
        $extensions: {
          'nl.nldesignsystem.theme-wizard.css-authored-as': 'blue',
          'nl.nldesignsystem.theme-wizard.css-properties': ['color'],
          'nl.nldesignsystem.theme-wizard.token-id': 'blue-e211194c',
          'nl.nldesignsystem.theme-wizard.usage-count': 1,
        },
        $type: 'color',
        $value: {
          alpha: 1,
          colorSpace: 'srgb',
          components: [0, 0, 1],
        },
      },
      {
        $extensions: {
          'nl.nldesignsystem.theme-wizard.css-authored-as': 'Arial, system-ui, sans-serif',
          'nl.nldesignsystem.theme-wizard.css-properties': ['font-family'],
          'nl.nldesignsystem.theme-wizard.token-id': 'fontFamily-31fb7466',
          'nl.nldesignsystem.theme-wizard.usage-count': 1,
        },
        $type: 'fontFamily',
        $value: ['Arial', 'system-ui', 'sans-serif'],
      },
      {
        $extensions: {
          'nl.nldesignsystem.theme-wizard.css-authored-as': '16px',
          'nl.nldesignsystem.theme-wizard.css-properties': ['font-size'],
          'nl.nldesignsystem.theme-wizard.token-id': 'fontSize-171eed',
          'nl.nldesignsystem.theme-wizard.token-subtype': 'font-size',
          'nl.nldesignsystem.theme-wizard.usage-count': 1,
        },
        $type: 'dimension',
        $value: {
          unit: 'px',
          value: 16,
        },
      },
    ]);
  });
});
