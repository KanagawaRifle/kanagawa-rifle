import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * V8 の明示的コンパイルヒント（https://v8.dev/blog/explicit-compile-hints）
 *
 * ファイルの先頭にこのコメントがあると、Chrome は中の関数を読み込みと同時に（async の script はダウンロード中に
 * 別スレッドで）コンパイルする。無いと、React・Next.js のモジュールは最初に呼ばれたときにメインスレッドで
 * コンパイルされ、ハイドレーションの前に長いタスクができる。対応しないブラウザはただのコメントとして読み飛ばす。
 */
export const COMPILE_HINT = '//# allFunctionsCalledOnLoad\n';

/** ブラウザに送る JavaScript のファイルの先頭にコンパイルヒントを付け、付けたファイルの数を返す */
export async function addCompileHints(directory: string): Promise<number> {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  let count = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.js')) continue;
    const file = path.join(entry.parentPath, entry.name);
    const source = await readFile(file, 'utf8');
    if (source.startsWith(COMPILE_HINT)) continue;
    // 行が1行ずれるが、ブラウザ向けのソースマップは作っていない（next.config.ts の productionBrowserSourceMaps）
    await writeFile(file, COMPILE_HINT + source);
    count++;
  }
  return count;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const directory = path.resolve(process.argv[2] ?? '.next/static/chunks');
  addCompileHints(directory)
    .then((count) => {
      console.log(`Added V8 compile hints to ${count} JavaScript files in ${path.relative(process.cwd(), directory)}`);
    })
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
