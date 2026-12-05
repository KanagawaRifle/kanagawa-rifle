// @vitest-environment node
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { addCompileHints, addCompileHintsToBuild, COMPILE_HINT } from './add-compile-hints';

describe('addCompileHints', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'yrsa-compile-hints-'));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('JavaScript のファイルの先頭にだけヒントを付ける', async () => {
    await mkdir(path.join(directory, 'nested'));
    await writeFile(path.join(directory, 'a.js'), 'console.log(1);');
    await writeFile(path.join(directory, 'nested', 'b.js'), '(globalThis.TURBOPACK||[]).push([]);');
    await writeFile(path.join(directory, 'c.css'), 'body{}');

    expect(await addCompileHints(directory)).toBe(2);

    expect(await readFile(path.join(directory, 'a.js'), 'utf8')).toBe(`${COMPILE_HINT}console.log(1);`);
    expect(await readFile(path.join(directory, 'nested', 'b.js'), 'utf8')).toBe(
      `${COMPILE_HINT}(globalThis.TURBOPACK||[]).push([]);`,
    );
    expect(await readFile(path.join(directory, 'c.css'), 'utf8')).toBe('body{}');
  });

  it('二度実行しても重ねて付けない', async () => {
    await writeFile(path.join(directory, 'a.js'), 'console.log(1);');

    await addCompileHints(directory);
    expect(await addCompileHints(directory)).toBe(0);

    expect(await readFile(path.join(directory, 'a.js'), 'utf8')).toBe(`${COMPILE_HINT}console.log(1);`);
  });

  it('Vercel のアダプターが作る配布用のコピーにも付ける', async () => {
    const built = path.join(directory, '.next/static/chunks');
    const deployed = path.join(directory, '.next/output/static/_next/static/chunks');
    await mkdir(built, { recursive: true });
    await mkdir(deployed, { recursive: true });
    await writeFile(path.join(built, 'a.js'), 'a();');
    await writeFile(path.join(deployed, 'a.js'), 'a();');

    expect(await addCompileHintsToBuild(directory)).toEqual({
      '.next/static': 1,
      '.next/output/static/_next/static': 1,
    });
    expect(await readFile(path.join(deployed, 'a.js'), 'utf8')).toBe(`${COMPILE_HINT}a();`);
  });

  it('手元のビルド（配布用のコピーが無い）では next build の出力だけに付ける', async () => {
    await mkdir(path.join(directory, '.next/static/chunks'), { recursive: true });
    await writeFile(path.join(directory, '.next/static/chunks/a.js'), 'a();');

    expect(await addCompileHintsToBuild(directory)).toEqual({ '.next/static': 1 });
  });

  it('next build の出力が無ければ失敗する', async () => {
    await expect(addCompileHintsToBuild(directory)).rejects.toThrow(/ENOENT/);
  });
});
