'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** 動かす時を知らせる属性。waiting（画面の外で待つ）・in（画面に入ったので動かす）・shown（最初から見えていたので動かさない） */
const STATE = 'data-range-motion-state';

/**
 * 射撃場のページで、画面に入ったときに一度だけ動かす部品（data-range-motion を付けた写真・花ごよみの行・道順の手順）に、
 * 動かす時を知らせる。動きそのものは app/globals.css の「射撃場のページの動き」にある
 *
 * - ページを開いたときに画面に見えている部品は動かさない（見えていた写真が一度消えてから現れることはない）
 * - 画面の外の部品だけを待たせ（waiting）、画面の下端から 12% の所まで入ったら動かす（in）
 * - 同時に入った部品は、上から（同じ高さなら左から）順に少しずつ遅らせる（--range-motion-order。遅らせる幅は種類ごとに CSS で決める）。
 *   順番は、写真は写真どうし、道順の手順・花ごよみの行は同じ一覧の中で数える（ページ内リンクで移ると写真と手順が一度に入り、
 *   まとめて数えると道順の最後の丸が 3 秒以上遅れた）
 * - 動きを減らす設定のとき・IntersectionObserver の無いブラウザでは何もしない（すべて最初から見える）
 *
 * スクロールに連動させて途中の形で止めないのは、花ごよみの見ごろの帯や道順の線が途中までの形で止まると、
 * 見ごろの季節や道が途切れているように読めるため。ページを移るたびに、新しいページの部品を探し直す。何も描かない。
 *
 * 最初に開いたページの動きが終わるころ（1秒後）に、html に data-range-entered を付ける。表示中のページの印（ページ切り替えの下線）は、
 * 最初に開いたときだけ中央から伸ばし、その後にページを移ったときは前のページの位置から滑らせる（range-header.tsx の ViewTransition）。
 * ページを移った後に付けると、新しいページの下線が伸びる動きの初め（幅 0）のまま滑ってしまい、線が見えなかった。
 */
export function RangeMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const timer = window.setTimeout(() => document.documentElement.setAttribute('data-range-entered', ''), 1000);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const counts = new Map<unknown, number>();
        entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          )
          .forEach((entry) => {
            const target = entry.target as HTMLElement;
            const group = target.dataset.rangeMotion === 'photo' ? 'photo' : target.parentElement;
            const order = counts.get(group) ?? 0;
            counts.set(group, order + 1);
            target.style.setProperty('--range-motion-order', String(order));
            target.setAttribute(STATE, 'in');
            observer.unobserve(target);
          });
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    for (const element of document.querySelectorAll<HTMLElement>('[data-range-motion]')) {
      const state = element.getAttribute(STATE);
      if (state === 'in' || state === 'shown') continue;
      const rect = element.getBoundingClientRect();
      if (rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0) {
        element.setAttribute(STATE, 'shown');
        continue;
      }
      element.setAttribute(STATE, 'waiting');
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
