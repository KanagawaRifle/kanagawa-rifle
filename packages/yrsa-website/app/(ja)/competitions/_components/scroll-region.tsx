'use client';

import { useEffect, useRef, useState } from 'react';

interface ScrollRegionProps {
  /** はみ出したときの領域の読み上げ名。同じページの中で重ならないようにする */
  label: string;
  /** pre にするとき（コードの例） */
  as?: 'div' | 'pre';
  className?: string;
  children: React.ReactNode;
}

/**
 * スクロールする枠（表・コードの例・ダイアログの本文）
 *
 * 中身がはみ出したときだけ、Tab で選んで矢印キーでスクロールできる名前付きの領域にする。
 * はみ出さない広い画面では、表ごとに Tab が止まらないようにただの枠のままにする。
 */
export function ScrollRegion({ label, as: Tag = 'div', className, children }: ScrollRegionProps) {
  const ref = useRef<HTMLDivElement & HTMLPreElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // 端数の丸めで 1px だけ大きく出ることがあるので、それははみ出しとみなさない
    const update = () =>
      setScrollable(element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1);
    // 枠と中身の大きさが変わるたびに確かめる（監視を始めたときにも一度呼ばれる）
    const observer = new ResizeObserver(update);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className} {...(scrollable && { role: 'region', 'aria-label': label, tabIndex: 0 })}>
      {children}
    </Tag>
  );
}
