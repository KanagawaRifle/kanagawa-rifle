'use client';

import { useEffect, useRef, useState } from 'react';

type CopyState = 'idle' | 'copied' | 'failed';

/** ボタンの文字。押した結果を2〜3秒だけ見せ、元に戻す */
const labels: Record<CopyState, string> = {
  idle: 'URL をコピー',
  copied: 'コピーしました',
  failed: 'コピーできません',
};

/** 読み上げで知らせる文。ボタンの文字が変わっただけでは読み上げない環境があるので、別に知らせる */
const announcements: Record<CopyState, string> = {
  idle: '',
  copied: 'このページの URL をコピーしました。',
  failed: 'URL をコピーできませんでした。アドレスバーの URL をお使いください。',
};

/** ボタンの文字を「URL をコピー」に戻すまでの時間 */
const resetDelay = 3000;

interface CopyLinkButtonProps {
  url: string;
  className?: string;
}

/**
 * ページの URL をクリップボードにコピーするボタン
 *
 * 共有の部品（range-share.tsx）のうち、JavaScript を使うのはこのボタンだけ。
 * 結果はボタンの文字と、見えない status の領域（読み上げ）で知らせる。
 * 文字が変わってもボタンの幅は並びのマスで決まるので、周りはずれない。
 */
export function CopyLinkButton({ url, className }: CopyLinkButtonProps) {
  const [state, setState] = useState<CopyState>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function copy() {
    clearTimeout(resetTimer.current);
    // 続けて押したときも同じ文を読み上げるよう、いったん空にする
    setState('idle');
    try {
      // HTTPS でないページや許可がないときは、clipboard が無いか、書き込みが拒まれる
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('failed');
    }
    resetTimer.current = setTimeout(() => setState('idle'), resetDelay);
  }

  return (
    <>
      <button type="button" onClick={copy} className={className}>
        {labels[state]}
      </button>
      <span role="status" className="sr-only">
        {announcements[state]}
      </span>
    </>
  );
}
