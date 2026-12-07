'use client';

import { useEffect, useRef, useState } from 'react';

import type { Locale } from '@/lib/i18n';

type CopyState = 'idle' | 'copied' | 'failed';

/** ボタンの文字。押した結果を2〜3秒だけ見せ、元に戻す */
const labels: Record<Locale, Record<CopyState, string>> = {
  ja: { idle: 'URL をコピー', copied: 'コピーしました', failed: 'コピーできません' },
  en: { idle: 'Copy link', copied: 'Copied', failed: 'Could not copy' },
};

/** 読み上げで知らせる文。ボタンの文字が変わっただけでは読み上げない環境があるので、別に知らせる */
const announcements: Record<Locale, Record<CopyState, string>> = {
  ja: {
    idle: '',
    copied: 'このページの URL をコピーしました。',
    failed: 'URL をコピーできませんでした。アドレスバーの URL をお使いください。',
  },
  en: {
    idle: '',
    copied: 'The link to this page has been copied.',
    failed: 'Could not copy the link. Please use the URL in the address bar.',
  },
};

/** ボタンの文字を「URL をコピー」に戻すまでの時間 */
const resetDelay = 3000;

interface CopyLinkButtonProps {
  locale: Locale;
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
export function CopyLinkButton({ locale, url, className }: CopyLinkButtonProps) {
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
        {labels[locale][state]}
      </button>
      <span role="status" className="sr-only">
        {announcements[locale][state]}
      </span>
    </>
  );
}
