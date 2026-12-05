import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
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

/**
 * ブラウザに送る JavaScript の置き場所（プロジェクトからの相対パス）
 *
 * 1つ目は next build の出力。2つ目は Vercel のアダプターが next build の中（onBuildComplete）で作る配布用の
 * コピーで、Vercel ではこちらが配布される。手元のビルドには無いので、無ければ飛ばす。
 */
export const STATIC_DIRECTORIES = ['.next/static', '.next/output/static/_next/static'] as const;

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

const isDirectory = async (directory: string) => (await stat(directory).catch(() => null))?.isDirectory() ?? false;

/**
 * ビルドの出力にコンパイルヒントを付け、置き場所ごとの数を返す
 *
 * next build の出力（1つ目）が無いのは設定の誤りなので失敗させる。
 */
export async function addCompileHintsToBuild(projectDirectory: string): Promise<Record<string, number>> {
  const [required, ...optional] = STATIC_DIRECTORIES;
  const counts: Record<string, number> = { [required]: await addCompileHints(path.join(projectDirectory, required)) };
  for (const directory of optional) {
    const absolute = path.join(projectDirectory, directory);
    if (await isDirectory(absolute)) counts[directory] = await addCompileHints(absolute);
  }
  return counts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  addCompileHintsToBuild(process.cwd())
    .then((counts) => {
      for (const [directory, count] of Object.entries(counts)) {
        console.log(`Added V8 compile hints to ${count} JavaScript files in ${directory}`);
      }
    })
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
