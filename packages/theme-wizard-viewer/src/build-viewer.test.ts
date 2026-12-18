import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { x } from 'tinyexec';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildViewer } from './build-viewer.ts';

const cliPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'cli.ts');

let cwd: string;
let siteDir: string;
let outDir: string;

beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'theme-wizard-viewer-'));
  siteDir = path.join(cwd, 'site');
  outDir = path.join(cwd, 'dist');
  await mkdir(siteDir);
  await writeFile(path.join(siteDir, 'index.html'), '<!doctype html>');
  await mkdir(path.join(cwd, 'a'));
  await writeFile(path.join(cwd, 'a/theme.json'), '{"basis":{}}');
  await writeFile(path.join(cwd, 'b.json'), '{"brand":{}}');
});

afterEach(async () => {
  await rm(cwd, { force: true, recursive: true });
});

describe('buildViewer', () => {
  it('copies the site and themes, and writes the manifest', async () => {
    const entries = await buildViewer({ cwd, files: ['./a/theme.json', 'b.json'], outDir, siteDir });

    expect(entries).toEqual([{ path: 'a/theme.json' }, { path: 'b.json' }]);
    expect(JSON.parse(await readFile(path.join(outDir, 'themes.json'), 'utf-8'))).toEqual(entries);
    expect(await readFile(path.join(outDir, 'themes/a/theme.json'), 'utf-8')).toBe('{"basis":{}}');
    expect(await readFile(path.join(outDir, 'themes/b.json'), 'utf-8')).toBe('{"brand":{}}');
    expect(await readFile(path.join(outDir, 'index.html'), 'utf-8')).toBe('<!doctype html>');
  });

  it('lists a file given twice only once', async () => {
    const entries = await buildViewer({ cwd, files: ['b.json', './b.json'], outDir, siteDir });

    expect(entries).toEqual([{ path: 'b.json' }]);
  });

  it.each([['../outside.json'], ['a/../../outside.json'], ['/etc/theme.json']])(
    'rejects %s because it is outside the current directory',
    async (file) => {
      await expect(buildViewer({ cwd, files: [file], outDir, siteDir })).rejects.toThrow(
        'Path must be relative and inside the current directory',
      );
    },
  );

  it('rejects a missing file', async () => {
    await expect(buildViewer({ cwd, files: ['missing.json'], outDir, siteDir })).rejects.toThrow(
      'Cannot read file: missing.json',
    );
  });

  it('rejects invalid JSON without writing any output', async () => {
    await writeFile(path.join(cwd, 'broken.json'), '{');

    await expect(buildViewer({ cwd, files: ['b.json', 'broken.json'], outDir, siteDir })).rejects.toThrow(
      'Invalid JSON: broken.json',
    );
    await expect(readFile(path.join(outDir, 'themes.json'))).rejects.toThrow();
  });
});

describe('cli', () => {
  it('exits 1 and prints usage without files', async () => {
    const { exitCode, stderr } = await x(process.execPath, [cliPath], { nodeOptions: { cwd } });

    expect(exitCode).toBe(1);
    expect(stderr).toContain('USAGE');
  });

  it('exits 1 with the offending path for a missing file', async () => {
    const { exitCode, stderr } = await x(process.execPath, [cliPath, 'missing.json'], { nodeOptions: { cwd } });

    expect(exitCode).toBe(1);
    expect(stderr).toContain('Cannot read file: missing.json');
  });
});
