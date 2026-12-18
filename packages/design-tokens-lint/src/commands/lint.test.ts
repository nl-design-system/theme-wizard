import { renderStringToFrames } from 'ansivision';
import { dset } from 'dset';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { x } from 'tinyexec';
import { describe, expect, it, onTestFinished } from 'vitest';
import { validStartTokens } from '../fixtures.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcIndex = path.resolve(__dirname, '../index.ts');
const nodeExec = process.execPath;

async function createTempDir() {
  const testDir = await mkdtemp(path.join(os.tmpdir(), 'design-tokens-lint-'));
  onTestFinished(() => rm(testDir, { force: true, recursive: true }));
  return testDir;
}

it('exits 0 and prints success for valid tokens', async () => {
  const testDir = await createTempDir();
  await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(validStartTokens));

  const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, 'tokens.json'], { nodeOptions: { cwd: testDir } });

  expect(exitCode).toBe(0);
  expect(stderr).toBe('');
  const frames = await renderStringToFrames(stdout.trimEnd());
  expect(frames).toMatchInlineSnapshot(`
    [
      "✓ No issues found",
    ]
  `);
});

it('exits 1 and prints issues for invalid tokens', async () => {
  const testDir = await createTempDir();

  const bad = structuredClone(validStartTokens) as Record<string, unknown>;
  dset(bad, 'basis.color.transparent.$value', '{this.does.not.exist}');
  await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(bad));

  const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, 'tokens.json'], { nodeOptions: { cwd: testDir } });

  expect(exitCode).toBe(1);
  expect(stderr.length).toBeGreaterThan(0);
  const frames = await renderStringToFrames(stderr.trimEnd());
  expect(frames).toMatchInlineSnapshot(`
    [
      "✗ 1 issue found:
    • basis.color.transparent: Invalid token reference: can not find "this.does.not.exist"",
    ]
  `);
  expect(stdout).toBe('');
});

it('exits 1 with usage message when no file is given', async () => {
  const testDir = await createTempDir();

  const { exitCode, stderr } = await x(nodeExec, [srcIndex], { nodeOptions: { cwd: testDir } });

  expect(exitCode).toBe(1);
  expect(stderr).toContain('no input files provided');
});

it('merges multiple files and exits 0 when all are valid', async () => {
  const testDir = await createTempDir();
  const half = Object.fromEntries(Object.entries(validStartTokens).slice(0, 1));
  const other = Object.fromEntries(Object.entries(validStartTokens).slice(1));
  await writeFile(path.join(testDir, 'a.json'), JSON.stringify(half));
  await writeFile(path.join(testDir, 'b.json'), JSON.stringify(other));

  const { exitCode, stderr } = await x(nodeExec, [srcIndex, 'a.json', 'b.json'], { nodeOptions: { cwd: testDir } });

  expect(exitCode).toBe(0);
  expect(stderr).toBe('');
});

it('--verbose writes step messages to stderr', async () => {
  const testDir = await createTempDir();
  await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(validStartTokens));

  const { exitCode, stderr } = await x(nodeExec, [srcIndex, '--verbose', 'tokens.json'], {
    nodeOptions: { cwd: testDir },
  });

  expect(exitCode).toBe(0);
  expect(stderr).toContain('Loading');
  expect(stderr).toContain('Validating tokens');
});

it('--debug writes intermediate JSON to stderr', async () => {
  const testDir = await createTempDir();
  await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify({ basis: validStartTokens.basis }));

  const { stderr } = await x(nodeExec, [srcIndex, '--debug', 'tokens.json'], { nodeOptions: { cwd: testDir } });

  expect(stderr).toContain('Parsed JSON:');
});

it('--exclude-parent-keys validates tokens wrapped in a layer', async () => {
  const testDir = await createTempDir();
  const layered = { 'my-layer': validStartTokens };
  await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(layered));

  const { exitCode } = await x(nodeExec, [srcIndex, '--exclude-parent-keys', 'tokens.json'], {
    nodeOptions: { cwd: testDir },
  });

  expect(exitCode).toBe(0);
});

describe('--out', () => {
  it.each(['-o', '--out'])('%s writes result JSON to file on success', async (flag) => {
    const testDir = await createTempDir();
    await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(validStartTokens));

    const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, flag, 'result.json', 'tokens.json'], {
      nodeOptions: { cwd: testDir },
    });

    expect(exitCode).toBe(0);
    expect(stderr).toBe('');
    const frames = await renderStringToFrames(stdout.trimEnd());
    expect(frames).toMatchInlineSnapshot(`
      [
        "✓ No issues found",
      ]
    `);
    const written = JSON.parse(await readFile(path.join(testDir, 'result.json'), 'utf8'));
    expect(written.success).toBe(true);
  });

  it('--out writes result JSON with issues on failure', async () => {
    const testDir = await createTempDir();
    const bad = structuredClone(validStartTokens) as Record<string, unknown>;
    dset(bad, 'basis.color.transparent.$value', '{this.does.not.exist}');
    await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(bad));

    const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, '--out', 'result.json', 'tokens.json'], {
      nodeOptions: { cwd: testDir },
    });

    expect(exitCode).toBe(1);
    expect(stderr.length).toBeGreaterThan(0);
    expect(stdout).toBe('');
    const written = JSON.parse(await readFile(path.join(testDir, 'result.json'), 'utf8'));
    expect(written.success).toBe(false);
    expect(written.issues.length).toBeGreaterThan(0);
  });

  it('--out exits 1 when output path is not writable', async () => {
    const testDir = await createTempDir();
    await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(validStartTokens));

    const { exitCode, stderr, stdout } = await x(
      nodeExec,
      [srcIndex, '--out', '/nonexistent/dir/result.json', 'tokens.json'],
      { nodeOptions: { cwd: testDir } },
    );

    expect(exitCode).toBe(1);
    expect(stderr).toContain('could not write output file');
    expect(stdout).toBe('');
  });
});

describe('--max-errors', () => {
  it('exits 0 and still prints issues when issue count is below the limit', async () => {
    const testDir = await createTempDir();
    const bad = structuredClone(validStartTokens) as Record<string, unknown>;
    dset(bad, 'basis.color.transparent.$value', '{this.does.not.exist}');
    await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(bad));

    const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, '--max-errors=2', 'tokens.json'], {
      nodeOptions: { cwd: testDir },
    });

    expect(exitCode).toBe(0);
    expect(stderr).toContain('1 issue found');
    expect(stdout).toBe('');
  });

  it('exits 0 when issue count equals the limit', async () => {
    const testDir = await createTempDir();
    const bad = structuredClone(validStartTokens) as Record<string, unknown>;
    dset(bad, 'basis.color.transparent.$value', '{this.does.not.exist}');
    await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(bad));

    const { exitCode, stderr } = await x(nodeExec, [srcIndex, '--max-errors', '1', 'tokens.json'], {
      nodeOptions: { cwd: testDir },
    });

    expect(exitCode).toBe(0);
    expect(stderr).toContain('this.does.not.exist');
  });

  it('exits 1 when issue count exceeds the limit', async () => {
    const testDir = await createTempDir();
    const bad = structuredClone(validStartTokens) as Record<string, unknown>;
    dset(bad, 'basis.color.transparent.$value', '{this.does.not.exist}');
    await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(bad));

    const { exitCode, stderr } = await x(nodeExec, [srcIndex, '--max-errors=0', 'tokens.json'], {
      nodeOptions: { cwd: testDir },
    });

    expect(exitCode).toBe(1);
    expect(stderr).toContain('1 issue found');
  });

  it.each(['-1', '1.5', 'abc'])('exits 1 for invalid value %s', async (value) => {
    const testDir = await createTempDir();
    await writeFile(path.join(testDir, 'tokens.json'), JSON.stringify(validStartTokens));

    const { exitCode, stderr } = await x(nodeExec, [srcIndex, `--max-errors=${value}`, 'tokens.json'], {
      nodeOptions: { cwd: testDir },
    });

    expect(exitCode).toBe(1);
    expect(stderr).toContain('--max-errors must be a non-negative integer');
  });
});
