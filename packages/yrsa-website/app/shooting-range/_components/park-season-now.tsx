'use client';

import { useEffect, useRef } from 'react';

import { type DateKey, parseDateKey } from '@/lib/japanese-holidays';
import type { Season } from '@/lib/shooting-range';

import { useJapanNow } from '../_lib/use-japan-now';

/** 季節が始まる月（3〜5月が春、6〜8月が夏、9〜11月が秋、12〜2月が冬） */
const seasonStarts: readonly [Season, number][] = [
  ['春', 3],
  ['夏', 6],
  ['秋', 9],
  ['冬', 12],
];

const DAY_MS = 86_400_000;

/**
 * 日付の季節と、その季節の中のどのあたりか（季節の初日が 0、最終日の終わりが 1）
 *
 * 花ごよみの季節の列は3か月ずつなので、列の中の位置に「いま」の線を引ける。
 */
export function seasonOf(date: DateKey): { season: Season; progress: number } {
  const { year, month, day } = parseDateKey(date);
  // 1・2月は前の年の12月から始まる冬
  const [season, startMonth] = [...seasonStarts].reverse().find(([, start]) => month >= start) ?? seasonStarts[3]!;
  const startYear = month < startMonth ? year - 1 : year;
  const start = Date.UTC(startYear, startMonth - 1, 1);
  const end = Date.UTC(startYear, startMonth - 1 + 3, 1);
  const progress = (Date.UTC(year, month - 1, day) + DAY_MS / 2 - start) / (end - start);
  return { season, progress };
}

/**
 * 花ごよみの「いま」。今日（日本時間）の季節の列の、季節の中の位置に公園のピンクの細い線を引き、季節の見出しの上に「いま」と書く
 *
 * 静的なページなので、今日の季節はブラウザで求める（ビルドした日の季節のまま止まらない）。花ごよみの季節の見出しと各行の季節の欄
 * （data-season）のうち、今日の季節のものに data-season-now を付け、線の位置（--season-now-at）を書く。見た目は app/globals.css。
 * 見ごろの帯と同じく飾りで、読み上げでは各行の見ごろの季節の文字を読む。何も描かない。
 */
export function ParkSeasonNow() {
  const ref = useRef<HTMLSpanElement>(null);
  const now = useJapanNow();
  const date = now?.date;
  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root || !date) return;
    const { season, progress } = seasonOf(date);
    root.style.setProperty('--season-now-at', `${(Math.min(Math.max(progress, 0), 1) * 100).toFixed(1)}%`);
    for (const element of root.querySelectorAll<HTMLElement>('[data-season]')) {
      element.toggleAttribute('data-season-now', element.dataset.season === season);
    }
  }, [date]);
  return <span ref={ref} hidden />;
}
