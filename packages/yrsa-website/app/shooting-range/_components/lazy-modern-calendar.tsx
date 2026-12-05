'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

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

/** 画面に入る少し前から読み込み始める距離 */
const PRELOAD_MARGIN = '600px 0px';

/**
 * 射撃場カレンダーの遅延読み込み
 *
 * FullCalendar は重いので、カレンダーが画面に近づいてから読み込む（料金だけを見る人には読み込ませない）。
 * 読み込みの前後で下の内容がずれないよう高さを確保する。
 */
export function LazyModernCalendar() {
  const ref = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-h-[480px] sm:min-h-[640px]">
      {isNear ? <ModernCalendar /> : <CalendarPlaceholder />}
    </div>
  );
}
