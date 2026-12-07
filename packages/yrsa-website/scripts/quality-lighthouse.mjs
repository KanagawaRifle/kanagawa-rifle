// 射撃場の6ページを Lighthouse で繰り返し測り、各回の値と中央値を JSON に書く
//
// 使い方:
//   node scripts/quality-lighthouse.mjs --base https://localhost:4430 --runs 5 --form both --out <JSON のパス> [--insecure] [--paths /shooting-range,/shooting-range/guide]
// --base は測る先（本番 https://yokosuka.kanagawa-rifle.org、手元は quality-h2-proxy.mjs の URL）。--insecure は自己署名の証明書を許す。
// 同じ --out を指定すると、足りない回数だけ追加で測る（変更前・変更後を交互に測るときは、--runs を 1, 2, 3… と増やして交互に呼ぶ）。
// Chrome は Playwright の Chromium を使う（npx playwright install chromium。CHROME_PATH で渡す）。Lighthouse は作業用のフォルダで動かす。
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const require = createRequire(import.meta.url);
const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'https://yokosuka.kanagawa-rifle.org' },
    runs: { type: 'string', default: '3' },
    form: { type: 'string', default: 'both' },
    out: { type: 'string' },
    label: { type: 'string', default: '' },
    insecure: { type: 'boolean', default: false },
    // 測るページを絞る（コンマ区切りのパス。例: /shooting-range,/shooting-range/guide）
    paths: { type: 'string', default: '' },
  },
});
if (!values.out) {
  console.error('--out に結果を書く JSON のパスを指定してください');
  process.exit(1);
}

export const RANGE_PATHS = [
  '/shooting-range',
  '/shooting-range/beam-rifle',
  '/shooting-range/guide',
  '/shooting-range/competitions',
  '/shooting-range/access',
  '/shooting-range/news',
];

const metrics = [
  'performance',
  'accessibility',
  'bestPractices',
  'seo',
  'fcp',
  'lcp',
  'tbt',
  'cls',
  'si',
  'bytes',
  'requests',
];

export function median(list) {
  const sorted = list.filter((value) => typeof value === 'number').sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Lighthouse の結果から、記録する値を取り出す */
export function summarize(lhr) {
  const audit = (id) => lhr.audits[id]?.numericValue ?? null;
  const failed = (category) =>
    (lhr.categories[category]?.auditRefs ?? [])
      .map((ref) => lhr.audits[ref.id])
      .filter((item) => item && item.scoreDisplayMode === 'binary' && item.score !== null && item.score < 1)
      .map((item) => item.id);
  return {
    performance: lhr.categories.performance?.score ?? null,
    accessibility: lhr.categories.accessibility?.score ?? null,
    bestPractices: lhr.categories['best-practices']?.score ?? null,
    seo: lhr.categories.seo?.score ?? null,
    fcp: audit('first-contentful-paint'),
    lcp: audit('largest-contentful-paint'),
    tbt: audit('total-blocking-time'),
    cls: audit('cumulative-layout-shift'),
    si: audit('speed-index'),
    bytes: audit('total-byte-weight'),
    requests: lhr.audits['network-requests']?.details?.items?.length ?? null,
    failed: [...failed('accessibility'), ...failed('best-practices'), ...failed('seo')],
    lighthouseVersion: lhr.lighthouseVersion,
    userAgent: lhr.environment?.hostUserAgent ?? null,
    benchmarkIndex: lhr.environment?.benchmarkIndex ?? null,
    fetchTime: lhr.fetchTime,
  };
}

function main() {
  const out = resolve(values.out);
  mkdirSync(dirname(out), { recursive: true });
  const work = mkdtempSync(join(tmpdir(), 'range-lighthouse-'));
  const lighthouse = require.resolve('lighthouse/cli/index.js');
  const chrome = require('@playwright/test').chromium.executablePath();
  const forms = values.form === 'both' ? ['mobile', 'desktop'] : [values.form];
  const runs = Number(values.runs);
  const data = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { conditions: {}, results: {} };
  data.conditions = {
    base: values.base,
    note: 'Lighthouse の既定の絞り込み（モバイルは Slow 4G・CPU 4倍、デスクトップは --preset=desktop）',
  };

  const paths = values.paths ? values.paths.split(',') : RANGE_PATHS;
  for (const path of paths) {
    for (const form of forms) {
      const key = `${values.label}${path}|${form}`;
      const entry = (data.results[key] ??= { url: `${values.base}${path}`, form, runs: [] });
      while (entry.runs.length < runs) {
        const file = join(work, 'report.json');
        const args = [
          lighthouse,
          entry.url,
          '--output=json',
          `--output-path=${file}`,
          '--quiet',
          `--chrome-flags=--headless=new --no-sandbox${values.insecure ? ' --ignore-certificate-errors' : ''}`,
          '--only-categories=performance,accessibility,best-practices,seo',
          ...(form === 'desktop' ? ['--preset=desktop'] : []),
        ];
        execFileSync(process.execPath, args, {
          cwd: work,
          // Lighthouse の CLI に Chrome の場所の引数は無く、CHROME_PATH で選ぶ。指定しないと、WSL では Windows 側の Chrome が使われ、
          // 終わっても止まらずに1回ごとに残った（2026-12-07、200個・約37GB）
          env: { ...process.env, CHROME_PATH: chrome },
          stdio: ['ignore', 'ignore', 'inherit'],
        });
        const run = summarize(JSON.parse(readFileSync(file, 'utf8')));
        entry.runs.push(run);
        console.log(
          key,
          entry.runs.length,
          `P${run.performance} A${run.accessibility} LCP${Math.round(run.lcp)} TBT${Math.round(run.tbt)}`,
        );
        entry.median = Object.fromEntries(metrics.map((metric) => [metric, median(entry.runs.map((r) => r[metric]))]));
        writeFileSync(out, `${JSON.stringify(data, null, 1)}\n`);
      }
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
