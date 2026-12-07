'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * 画面に近づいたときに読み込む iframe（各ページの終わりの所在地の地図）
 *
 * loading="lazy" だけでは、Chrome は画面から 1,250〜2,500px 先の iframe も読み込む。内容の短いページでは、開いたときに
 * Google マップの埋め込み（600〜700KiB）を読み、ページの転送量がおよそ2倍になっていた（2026-12-07 の計測、幅 1350px）。
 * 画面の 200px 手前に来たときに iframe を描く。スクロールして地図の所まで来れば、これまでと同じ地図が出る。
 * それまでは同じ大きさの枠（className）だけを置く。src の無い iframe を先に置くと、中身の無い文書（about:blank）の枠が
 * 読み上げの対象になり、言語も無い文書として検査に掛かった（IBM Equal Access の html_lang_exists）。
 * JavaScript が動かないときは地図を出さない（同じ節の「地図を開く」から Google マップを開ける）。
 */
export function NearViewFrame({ src, title, className }: { src: string; title: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    // IntersectionObserver の無いブラウザでは、すぐ（次のタスクで）読み込む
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
      { rootMargin: '200px 0px' },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {near && (
        <iframe
          src={src}
          title={title}
          className="block h-full w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
    </div>
  );
}
