# Theme Wizard viewer

A read-only Theme Wizard style guide for one or more design token files. It shows the colour, typography, spacing and border pages and the design tokens overview, plus a theme picker, the accessibility issues drawer and a download page for the selected theme as JSON or CSS.

The CLI copies a prebuilt static site and your theme files into `./dist`. Nothing is compiled in your repository, and you only need Node.js 20.12 or newer.

## Usage

Run the CLI from the root of the repository that contains your theme files, and pass each file as a relative path:

```shell
npx @nl-design-system-community/theme-wizard-viewer themes/a/theme.json themes/b/theme.json
```

This writes the site to `./dist`:

```text
dist/
├── index.html, color-system/, …   the style guide pages
├── themes.json                    the list of themes, in the order you passed them
└── themes/themes/a/theme.json     a copy of each theme file
```

The first theme is selected by default. The viewer remembers the last theme picked in that browser.

The CLI stops with an error, and writes nothing, when a file:

- does not exist or is not valid JSON;
- is an absolute path, or a path outside the current directory (for example `../theme.json`).

Accessibility issues in the tokens are not CLI errors. They are shown in the drawer in the page header.

## Preview locally

The site loads `/themes.json`, so it needs to be served over HTTP from the root of a domain. Opening `dist/index.html` directly does not work. Use any static file server, for example:

```shell
npx http-server dist
```

Then open <http://localhost:8080>.

## Deploy

`dist` is a plain static site, so you can upload it to any static host.

For Vercel, set these in the project settings:

- **Build command:** `npx @nl-design-system-community/theme-wizard-viewer themes/a/theme.json themes/b/theme.json`
- **Output directory:** `dist`
- **Framework preset:** Other

## Development

This package lives in the Theme Wizard monorepo. It uses the built output of `theme-wizard-app` and `clippy-components`, so build those along with it:

```shell
pnpm install
pnpm --filter @nl-design-system-community/theme-wizard-viewer... run build
```

The trailing `...` also builds the workspace packages it depends on. The build writes the Astro site to `dist/site` and the CLI to `dist/cli.js`.

Try the built CLI on any theme files, then serve the result:

```shell
cd path/to/folder-with-themes
node path/to/theme-wizard/packages/theme-wizard-viewer/dist/cli.js theme.json
npx http-server dist
```

Run the tests and checks from `packages/theme-wizard-viewer`:

```shell
pnpm test
pnpm run lint
pnpm run lint-build:astro
```

The pages in `src/pages` are copies of the style guide pages in `theme-wizard-website`, without the component examples.
