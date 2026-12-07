import { useEffect, useRef } from 'react';

/**
 * 中身が替わったとき（value が変わったとき）、要素を少し下から入れ直す（本日の利用案内の答えの欄）
 *
 * 予定表を読んで「通常は 8:30〜21:00」が「休場日のため利用不可」などに替わるとき、2行の答えが1行にまとまるときに、
 * ぱっと替わらないようにする。答えの欄（dl）は作り直さずに動かす（作り直すと、予定表を読んだ後に現れた新しい文字として
 * Lighthouse の LCP が予定表の読み込みを待つことがある。range-status.tsx）。最初に描いたときは動かさない。
 * 動きを減らす設定のときと、Web Animations のないブラウザでは動かさない。返す ref を動かす要素に付ける。
 */
export function useSwapMotion<T extends HTMLElement>(value: string) {
  const ref = useRef<T>(null);
  const previous = useRef(value);
  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    const element = ref.current;
    if (
      !element ||
      typeof element.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    element.animate(
      [
        { opacity: 0, translate: '0 0.4em' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 320, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)' },
    );
  }, [value]);
  return ref;
}
