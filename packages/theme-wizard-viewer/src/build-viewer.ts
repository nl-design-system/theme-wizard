import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export type ThemeEntry = {
  path: string;
};

type Options = {
  cwd: string;
  files: string[];
  outDir: string;
  siteDir: string;
};

// Errors caused by user input, reported without a stack trace
export class ViewerInputError extends Error {}

const toUrlPath = (file: string) => path.normalize(file).split(path.sep).join('/');

const isInsideCwd = (file: string) => !path.isAbsolute(file) && !path.normalize(file).split(/[\\/]/).includes('..');

async function readThemeFile(cwd: string, file: string): Promise<string> {
  let contents: string;
  try {
    contents = await readFile(path.resolve(cwd, file), 'utf-8');
  } catch {
    throw new ViewerInputError(`Cannot read file: ${file}`);
  }
  try {
    JSON.parse(contents);
  } catch {
    throw new ViewerInputError(`Invalid JSON: ${file}`);
  }
  return contents;
}

export async function buildViewer({ cwd, files, outDir, siteDir }: Options): Promise<ThemeEntry[]> {
  const uniquePaths = [...new Set(files.map(toUrlPath))];
  if (uniquePaths.length === 0) {
    throw new ViewerInputError('No theme files given');
  }

  // Validate every file before writing anything
  const themes: { contents: string; path: string }[] = [];
  for (const file of uniquePaths) {
    if (!isInsideCwd(file)) {
      throw new ViewerInputError(`Path must be relative and inside the current directory: ${file}`);
    }
    themes.push({ contents: await readThemeFile(cwd, file), path: file });
  }

  await cp(siteDir, outDir, { recursive: true });
  for (const theme of themes) {
    const target = path.join(outDir, 'themes', theme.path);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, theme.contents);
  }

  const entries = themes.map((theme) => ({ path: theme.path }));
  await writeFile(path.join(outDir, 'themes.json'), JSON.stringify(entries));
  return entries;
}
