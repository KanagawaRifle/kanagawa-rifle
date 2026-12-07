'use client';

import dynamic from 'next/dynamic';
import { createContext, use, useEffect, useRef, useState } from 'react';

import type { Locale } from '@/lib/i18n';

import { CalendarPlaceholder } from './calendar-placeholder';
import type { RangeCalendarProps } from './range-calendar';

/** 予定表の部品を読み込む間の枠の言語。next/dynamic の loading は部品の props を受け取らないので、上から渡す */
const PlaceholderLocale = createContext<Locale>('ja');

function LoadingPlaceholder() {
  return <CalendarPlaceholder locale={use(PlaceholderLocale)} />;
}

const RangeCalendar = dynamic(() => import('./range-calendar').then((module) => module.RangeCalendar), {
  ssr: false,
  loading: LoadingPlaceholder,
});

/** 画面に入る少し前から読み込み始める距離（トップページの予定表 lazy-google-calendar.tsx と同じ） */
const PRELOAD_MARGIN = '600px 0px';

/**
 * 画面に近づいてから読み込む月の予定表（施設トップ・利用案内のページ。どちらも最初の画面のずっと下にある）
 *
 * 予定表の部品（月の表・日付のダイアログ）のコードを、最初の画面の写真や本日の利用案内と同時に読み込まない。
 * 施設トップのモバイルの Lighthouse は、最初の画面の写真が描かれるまでに読み込んだ JavaScript をすべて数えるので、
 * 最初に読み込むコードを減らすと性能の値が上がる（AGENTS.md）。予定表はもともとブラウザで今日の日付が分かってから描くので、
 * サーバーで描く内容（読み込み中の枠）は変わらない。IntersectionObserver の無いブラウザでは、すぐ読み込む。
 */
export function LazyRangeCalendar(props: RangeCalendarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timer = window.setTimeout(() => setNear(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <PlaceholderLocale value={props.locale}>
        {near ? <RangeCalendar {...props} /> : <CalendarPlaceholder locale={props.locale} />}
      </PlaceholderLocale>
    </div>
  );
}
