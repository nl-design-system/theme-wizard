import type { BaseDesignToken } from '@nl-design-system-community/design-tokens-schema';
import startTokens from '@nl-design-system-unstable/start-design-tokens/dist/tokens.json';
import dlv from 'dlv';
import { dset } from 'dset';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { x } from 'tinyexec';
import { describe, expect, it, onTestFinished } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcIndex = path.resolve(__dirname, '../index.ts');
const nodeExec = process.execPath;

async function createTempDir() {
  const cwd = await mkdtemp(path.join(os.tmpdir(), 'design-tokens-lint-'));
  onTestFinished(() => rm(cwd, { force: true, recursive: true }));
  return cwd;
}

it('exits 0 and outputs candidates JSON to stdout', async () => {
  const cwd = await createTempDir();
  await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify(startTokens));

  const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, 'suggest-reuse', 'tokens.json'], {
    nodeOptions: { cwd },
  });

  expect(exitCode).toBe(0);
  expect(stderr).toBe('');
  const candidates = JSON.parse(stdout);
  expect(Array.isArray(candidates)).toBe(true);
  expect(candidates.length).toBeGreaterThan(0);
  for (const candidate of candidates) {
    expect(candidate).toMatchObject({
      path: expect.any(Array),
      suggestion: expect.objectContaining({
        path: expect.any(Array),
        token: expect.any(Object),
      }),
      token: expect.any(Object),
    });
  }
});

it('exits 1 with message for invalid tokens', async () => {
  const cwd = await createTempDir();
  const bad = structuredClone(startTokens) as Record<string, unknown>;
  dset(bad, 'basis.color.transparent.$value', '{this.does.not.exist}');
  await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify(bad));

  const { exitCode, stderr } = await x(nodeExec, [srcIndex, 'suggest-reuse', 'tokens.json'], { nodeOptions: { cwd } });

  expect(exitCode).toBe(1);
  expect(stderr).toContain('JSON is invalid');
  expect(stderr).toContain('design-tokens-lint');
});

it('exits 1 when no files provided', async () => {
  const cwd = await createTempDir();

  const { exitCode, stderr } = await x(nodeExec, [srcIndex, 'suggest-reuse'], { nodeOptions: { cwd } });

  expect(exitCode).toBe(1);
  expect(stderr).toContain('no input files provided');
});

it('--verbose logs steps to stderr', async () => {
  const cwd = await createTempDir();
  await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify(startTokens));

  const { exitCode, stderr } = await x(nodeExec, [srcIndex, 'suggest-reuse', 'tokens.json', '--verbose'], {
    nodeOptions: { cwd },
  });

  expect(exitCode).toBe(0);
  expect(stderr).toContain('Loading');
  expect(stderr).toContain('Finding reusable candidates');
});

it('--debug logs intermediate data to stderr', async () => {
  const cwd = await createTempDir();
  await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify({ basis: startTokens.basis }));

  const { stderr } = await x(nodeExec, [srcIndex, 'suggest-reuse', 'tokens.json', '--debug'], { nodeOptions: { cwd } });

  expect(stderr).toContain('Parsed JSON:');
});

describe('--out', () => {
  it('writes candidates JSON to file', async () => {
    const cwd = await createTempDir();
    await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify(startTokens));

    const { exitCode, stderr, stdout } = await x(
      nodeExec,
      [srcIndex, 'suggest-reuse', 'tokens.json', '--out', 'candidates.json'],
      { nodeOptions: { cwd } },
    );

    expect(exitCode).toBe(0);
    expect(stderr).toBe('');
    expect(stdout).toBe('');
    const candidates = JSON.parse(await readFile(path.join(cwd, 'candidates.json'), 'utf8'));
    expect(Array.isArray(candidates)).toBe(true);
  });

  it('exits 1 when output path is not writable', async () => {
    const cwd = await createTempDir();
    await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify(startTokens));

    const { exitCode, stderr, stdout } = await x(
      nodeExec,
      [srcIndex, 'suggest-reuse', 'tokens.json', '--out', '/nonexistent/dir/candidates.json'],
      { nodeOptions: { cwd } },
    );

    expect(exitCode).toBe(1);
    expect(stderr).toContain('could not write output file');
    expect(stdout).toBe('');
  });
});

describe('--fix', () => {
  it('outputs modified tokens JSON to stdout', async () => {
    const cwd = await createTempDir();
    await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify(startTokens));

    const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, 'suggest-reuse', 'tokens.json', '--fix'], {
      nodeOptions: { cwd },
    });

    expect(exitCode).toBe(0);
    expect(stderr).toBe('');
    // Output is the full token tree — too large to fully parse from stdout.
    // Verify it's non-empty JSON; the specific fix is asserted in the --out test.
    expect(stdout.startsWith('{')).toBe(true);
  });

  it('--out writes modified tokens JSON to file', async () => {
    const cwd = await createTempDir();

    const tokens = structuredClone(startTokens) as Record<string, unknown>;
    // Set a component token to the same value as basis.color.default.bg-document.
    // Both $value and original.$value must be set because useOriginalValue() preprocessing
    // restores $value from original.$value, overwriting a $value-only dset.
    dset(tokens, 'utrecht.action-group.background-color.$value', '#FCFCFC');
    dset(tokens, 'utrecht.action-group.background-color.original.$value', '#FCFCFC');
    await writeFile(path.join(cwd, 'tokens.json'), JSON.stringify(tokens));

    const { exitCode, stderr, stdout } = await x(
      nodeExec,
      [srcIndex, 'suggest-reuse', 'tokens.json', '--fix', '--out', 'fixed.json'],
      { nodeOptions: { cwd } },
    );

    expect(exitCode).toBe(0);
    expect(stderr).toBe('');
    expect(stdout).toBe('');

    const fixed: Record<string, unknown> = JSON.parse(await readFile(path.join(cwd, 'fixed.json'), 'utf8'));
    const token = dlv(fixed, ['utrecht', 'action-group', 'background-color']) as BaseDesignToken;

    expect(token.$value).toBe('{basis.color.default.bg-document}');
  });
});
