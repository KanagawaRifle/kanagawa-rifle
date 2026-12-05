'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const GoogleCalendar = dynamic(() => import('./google-calendar').then((module) => module.GoogleCalendar), {
  ssr: false,
});

/** 画面に入る少し前から読み込み始める距離 */
const PRELOAD_MARGIN = '600px 0px';

/**
 * トップページの予定表の遅延読み込み
 *
 * FullCalendar はサーバーでは何も描かず、ブラウザで描くまで予定表の場所は空になる。
 * 予定表は最初の画面の外にあるので、近づいてから読み込み、見出しの画像などの読み込みと取り合わないようにする。
 */
export function LazyGoogleCalendar() {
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

  return <div ref={ref}>{isNear && <GoogleCalendar />}</div>;
}
