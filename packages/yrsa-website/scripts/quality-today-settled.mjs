// 施設トップを開いてから「本日の利用案内」が確定する（予定表を読めた・読めなかった）までの時間を測る
//
// 使い方: node scripts/quality-today-settled.mjs --runs 7 --out <JSON のパス> <名前>=<URL> [<名前>=<URL> ...]
//   例: node scripts/quality-today-settled.mjs --runs 7 before=https://localhost:4431/shooting-range after=https://localhost:4432/shooting-range
// 値は、ページが残す User Timing の印 range-today-settled（app/_shooting-range/_components/range-status.tsx）の時刻。
// 条件: Playwright の Chromium、412×823 のスマートフォンの画面、DevTools と同じ絞り込み（遅延 150ms・下り 1.6Mbps・上り 750kbps、CPU 4倍）。
// 何も残っていない状態（cold）と、一度開いた後（warm、HTTP のキャッシュあり）を、名前の順を入れ替えながら交互に測り、中央値を書く。
// DevTools の絞り込みは要求ごとに遅延を足すので、接続の確立（preconnect の効果など）は実際より小さく出る。
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { chromium } from '@playwright/test';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    runs: { type: 'string', default: '5' },
    out: { type: 'string' },
  },
});
if (!values.out) {
  console.error('--out に結果を書く JSON のパスを指定してください');
  process.exit(1);
}
const targets = positionals.map((arg) => {
  const index = arg.indexOf('=');
  return { label: arg.slice(0, index), url: arg.slice(index + 1) };
});
const MARK = 'range-today-settled';

async function measure(browser, url, warm) {
  const context = await browser.newContext({
    viewport: { width: 412, height: 823 },
    deviceScaleFactor: 1.75,
    isMobile: true,
    hasTouch: true,
    ignoreHTTPSErrors: true,
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
  });
  await context.addInitScript(() => {
    window.__lcp = null;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  const settled = () =>
    page
      .waitForFunction((name) => performance.getEntriesByName(name, 'mark').length > 0, MARK, { timeout: 45_000 })
      .catch(() => {});
  if (warm) {
    await page.goto(url, { waitUntil: 'load' });
    await settled();
    await page.goto('about:blank');
  }
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let bytes = 0;
  cdp.on('Network.loadingFinished', (event) => {
    bytes += event.encodedDataLength;
  });
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  await settled();
  await page.waitForTimeout(1000);
  const result = await page.evaluate((name) => {
    const mark = performance.getEntriesByName(name, 'mark')[0];
    return { settled: mark?.startTime ?? null, state: mark?.detail?.state ?? null, lcp: window.__lcp };
  }, MARK);
  await context.close();
  return { ...result, kib: bytes / 1024 };
}

const median = (list) => {
  const sorted = list.filter((value) => typeof value === 'number').sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const browser = await chromium.launch({ args: ['--ignore-certificate-errors'] });
const results = {};
for (let run = 0; run < Number(values.runs); run += 1) {
  for (const warm of [false, true]) {
    for (const target of run % 2 ? [...targets].reverse() : targets) {
      const key = `${target.label}|${warm ? 'warm' : 'cold'}`;
      const result = await measure(browser, target.url, warm);
      (results[key] ??= []).push(result);
      console.log(key, run + 1, JSON.stringify(result));
    }
  }
}
await browser.close();
const summary = Object.fromEntries(
  Object.entries(results).map(([key, list]) => [
    key,
    {
      settled: median(list.map((r) => r.settled)),
      lcp: median(list.map((r) => r.lcp)),
      kib: median(list.map((r) => r.kib)),
      runs: list.length,
      notSettled: list.filter((r) => r.settled === null).length,
      failedToRead: list.filter((r) => r.state === 'error').length,
    },
  ]),
);
writeFileSync(
  values.out,
  `${JSON.stringify(
    {
      measuredAt: new Date().toISOString(),
      conditions:
        'Playwright Chromium, 412x823 mobile, DevTools throttling 150ms / 1.6Mbps / 750kbps, CPU x4, alternating order',
      summary,
      results,
    },
    null,
    1,
  )}\n`,
);
console.log(JSON.stringify(summary, null, 1));
