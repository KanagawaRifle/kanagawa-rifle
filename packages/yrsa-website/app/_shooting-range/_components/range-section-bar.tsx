'use client';

import { useEffect, useRef, useState } from 'react';

import { displayFont, pageContainer } from '../_lib/styles';

/** 帯の高さ（px）。app/globals.css の --range-scroll-padding（スクロールの上側の余白）にも入れてある */
const BAR_HEIGHT = 40;

/**
 * いま読んでいる節（data-range-section を付けた section）の名前。節の見出し（h2）がページ切り替えの下へ隠れてから、
 * その節の終わりまでの間だけ返す。どの節にもいなければ null
 *
 * line はページ切り替えの下端（画面の上端からの位置）。節は文書の順に並んでいるので、line より下から始まる節で探すのをやめる。
 */
export function currentSectionTitle(sections: Iterable<Element>, line: number): string | null {
  let title: string | null = null;
  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    if (rect.top > line) break;
    const heading = section.querySelector('h2');
    if (!heading) continue;
    if (heading.getBoundingClientRect().bottom <= line && rect.bottom > line + BAR_HEIGHT) {
      title = heading.textContent?.trim() || null;
    }
  }
  return title;
}

/**
 * ページ切り替えの下に出す、いま読んでいる節の名前の細い帯（2026-12-07、ユーザーの選択）
 *
 * 節の大きな見出しがページ切り替えの下に隠れると、帯が上から下りてきて節の名前を出し、次の節へ進むと名前が下から入れ替わる。
 * 節と節の間（見出しの無い所）と、見出しが見えている間は帯を引っ込める。本文の大きな見出しはそのまま置く
 * （大きな見出しそのものを固定すると、狭い画面では2行の見出しが画面の2割ほどを覆う）。
 * 見出しを繰り返すだけの飾りなので、読み上げない（aria-hidden）。押しても何も起きない。
 * 帯に隠れる所へ Tab キーやページ内リンクで移らないよう、スクロールの上側に帯の高さの余白を取る（app/globals.css）。
 * ページ切り替え（RangeNav）の上端に残る枠の中に置き、その下端に重ねる。
 * 組み方の文字列はそのままつなぐ（cn は tailwind-merge ごとブラウザへ送られ、利用案内のページの JavaScript が 9KB 増えた）。
 */
export function RangeSectionBar() {
  const ref = useRef<HTMLDivElement>(null);
  // title は帯に出す節の名前（無ければ帯を引っ込める）。shown は帯の文字で、引っ込める間も直前の名前のまま上へ動かす
  const [{ title, shown }, setBar] = useState<{ title: string | null; shown: string | null }>({
    title: null,
    shown: null,
  });

  useEffect(() => {
    const nav = ref.current?.parentElement;
    if (!nav) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = currentSectionTitle(
        document.querySelectorAll('[data-range-section]'),
        nav.getBoundingClientRect().bottom,
      );
      setBar((bar) => (bar.title === next ? bar : { title: next, shown: next ?? bar.shown }));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-full overflow-hidden"
      style={{ height: BAR_HEIGHT + 1 }}
      data-range-section-bar=""
    >
      <div
        className={`border-b border-stone-200 bg-white transition-transform duration-300 ease-out motion-reduce:transition-none ${
          title ? 'pointer-events-auto translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className={`${pageContainer} flex items-center overflow-hidden`} style={{ height: BAR_HEIGHT }}>
          {/* 名前が替わるたびに作り直し、下から入れる（app/globals.css の data-range-section-title） */}
          <p
            key={shown ?? ''}
            data-range-section-title=""
            className={`${displayFont} truncate text-[0.9375rem] leading-none text-stone-900 sm:text-base`}
          >
            {shown}
          </p>
        </div>
      </div>
    </div>
  );
}
