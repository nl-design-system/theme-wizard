import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, styleText } from 'node:util';
import { buildViewer, ViewerInputError } from './build-viewer.ts';

const OUT_DIR = 'dist';
// Resolves to <package>/dist/site from both src/cli.ts and the built dist/cli.js
const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist/site');

const USAGE = `
${styleText('bold', 'USAGE')}
  theme-wizard-viewer <file> [files...]

${styleText('bold', 'EXAMPLE')}
  theme-wizard-viewer themes/a/theme.json themes/b/theme.json

Writes a static site to ./${OUT_DIR} that shows the given themes.
`;

async function main() {
  let files: string[];
  try {
    files = parseArgs({ allowPositionals: true, options: {} }).positionals;
  } catch (error) {
    process.stderr.write(`${(error as Error).message}\n${USAGE}`);
    process.exitCode = 1;
    return;
  }

  if (files.length === 0) {
    process.stderr.write(USAGE);
    process.exitCode = 1;
    return;
  }

  try {
    const themes = await buildViewer({
      cwd: process.cwd(),
      files,
      outDir: path.resolve(OUT_DIR),
      siteDir: SITE_DIR,
    });
    process.stdout.write(`Wrote ./${OUT_DIR} with ${themes.length} theme(s)\n`);
  } catch (error) {
    if (error instanceof ViewerInputError) {
      process.stderr.write(`${styleText('red', 'Error:')} ${error.message}\n`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
}

await main();
