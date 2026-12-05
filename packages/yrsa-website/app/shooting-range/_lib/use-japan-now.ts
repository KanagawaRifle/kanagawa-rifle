import { startTransition, useEffect, useState } from 'react';

import type { DateKey } from '@/lib/japanese-holidays';
import { toJapanTime } from '@/lib/range-days';

/** 表示を更新する間隔。開場状況は分単位で変わり、日付は日本時間の0時に変わる */
const TICK_MS = 30_000;
const MINUTE_MS = 60_000;

/** 同じ分のあいだは同じ値を返し、無駄な再描画をしない */
function currentMinute(): number {
  return Math.floor(Date.now() / MINUTE_MS);
}

/**
 * 日本時間の今日の日付と、0時からの分。サーバーとハイドレーションの間は日時が分からないので null
 *
 * ハイドレーションの直後に同期で描き直すと、ページ全体のハイドレーションが一度に走って
 * メインスレッドを長く止める（Lighthouse の TBT が悪化した）。手の空いたときに、中断できる更新で反映する。
 */
export function useJapanNow(): { date: DateKey; minutes: number } | null {
  const [minute, setMinute] = useState<number | null>(null);
  useEffect(() => {
    const update = () => startTransition(() => setMinute(currentMinute()));
    // requestIdleCallback がないブラウザ（Safari）では次のタスクで反映する
    let cancelFirst: () => void;
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(update, { timeout: 1000 });
      cancelFirst = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(update, 0);
      cancelFirst = () => window.clearTimeout(id);
    }
    const timer = window.setInterval(update, TICK_MS);
    return () => {
      cancelFirst();
      window.clearInterval(timer);
    };
  }, []);
  if (minute === null) return null;
  return toJapanTime(new Date(minute * MINUTE_MS));
}
