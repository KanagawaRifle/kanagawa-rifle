'use client';

import { useEffect, useRef } from 'react';

/**
 * 画面に近づいたときに読み込む iframe（各ページの終わりの所在地の地図）
 *
 * loading="lazy" だけでは、Chrome は画面から 1,250〜2,500px 先の iframe も読み込む。内容の短いページでは、開いたときに
 * Google マップの埋め込み（600〜700KiB）を読み、ページの転送量がおよそ2倍になっていた（2026-12-07 の計測、幅 1350px）。
 * 画面の 200px 手前に来たときに src を入れる。スクロールして地図の所まで来れば、これまでと同じ地図が出る。
 * JavaScript が動かないときは地図を出さない（同じ節の「地図を開く」から Google マップを開ける）。
 */
export function NearViewFrame({ src, title, className }: { src: string; title: string; className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    // React は src を描かず、画面に近づいたときに iframe の src を直接入れる（入れた後は React が触らない）
    const load = () => {
      if (frame.getAttribute('src') !== src) frame.src = src;
    };
    if (typeof IntersectionObserver === 'undefined') {
      load();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          load();
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [src]);
  return (
    <iframe ref={ref} className={className} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
  );
}
