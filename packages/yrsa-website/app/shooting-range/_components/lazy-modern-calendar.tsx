'use client';

import dynamic from 'next/dynamic';

function CalendarPlaceholder() {
  return (
    <div
      role="status"
      className="flex h-full min-h-[inherit] items-center justify-center rounded-sm border border-stone-300 bg-white text-sm text-stone-600"
    >
      カレンダーを読み込んでいます…
    </div>
  );
}

const ModernCalendar = dynamic(() => import('./modern-calendar').then((module) => module.ModernCalendar), {
  ssr: false,
  loading: CalendarPlaceholder,
});

/**
 * 射撃場カレンダーの遅延読み込み
 *
 * FullCalendar はページ本体より後に読み込む。読み込みの前後で下の内容がずれないよう高さを確保する。
 */
export function LazyModernCalendar() {
  return (
    <div className="min-h-[480px] sm:min-h-[640px]">
      <ModernCalendar />
    </div>
  );
}
