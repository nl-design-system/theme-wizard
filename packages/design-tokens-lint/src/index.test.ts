import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { x } from 'tinyexec';
import { describe, expect, it } from 'vitest';
import pkg from '../package.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcIndex = path.resolve(__dirname, 'index.ts');
const nodeExec = process.execPath;

describe('--version', () => {
  it.each(['--version', '-V'])('%s exits 0 and prints version to stdout', async (flag) => {
    const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, flag]);

    expect(exitCode).toBe(0);
    expect(stderr).toBe('');
    expect(stdout).toContain(pkg.version);
  });
});

describe('--help', () => {
  it.each(['--help', '-h'])('%s exits 0 and prints help to stdout', async (flag) => {
    const { exitCode, stderr, stdout } = await x(nodeExec, [srcIndex, flag]);

    expect(exitCode).toBe(0);
    expect(stderr).toBe('');
    expect(stdout).toContain('design-tokens-lint');
    expect(stdout).toContain('suggest-reuse');
  });
});
