import { siteConfig } from '@/lib/config';

import { CopyLinkButton } from './copy-link-button';

interface RangeShareProps {
  /** ページのパス（canonical と同じ）。サイトの URL を付けて共有する */
  path: string;
  /** 共有の投稿に添える文（ページの title） */
  title: string;
}

/**
 * SNS の共有画面の URL
 *
 * どれもふつうのリンクで開き、JavaScript も外部のスクリプト（各社の公式ボタン）も読み込まない。
 * LINE の共有画面は URL だけを受け取る（ページの名前は共有画像の文字で伝わる）。
 */
function rangeShareLinks(url: string, title: string) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  return [
    { label: 'X で共有', href: `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}` },
    { label: 'Facebook で共有', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: 'LINE で送る', href: `https://social-plugins.line.me/lineit/share?url=${encodedUrl}` },
  ] as const;
}

/**
 * 共有の行き先。枠で囲んだ小さなボタンは申込書の部品のように見えたので（2026-12-07）、下線付きの文字のリンクを間を空けて並べる
 */
const shareAction =
  'inline-flex min-h-10 items-center text-sm text-stone-700 underline decoration-stone-300 underline-offset-4 hover:text-stone-900 hover:decoration-stone-900 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/**
 * 「このページを共有する」の節。各ページの本文の最後（射撃場へのお問い合わせの上）に置く
 *
 * 射撃場のページの決まりに合わせ、各社のロゴや色は使わず、サービスの名前を文字で書いたリンクを横に並べる。
 * 本文の最後に添えるものなので、見出しも小さくし、本文の節より目立たせない。
 */
export function RangeShare({ path, title }: RangeShareProps) {
  const url = new URL(path, siteConfig.baseUrl).href;
  return (
    <section
      aria-labelledby="range-share-heading"
      // 見出しとボタンを1行に並べ、本文の節より目立たせない（罫線は引かず、前の節とは余白で分ける）
      // 印刷では出さない（紙の上では共有できない）
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6 print:hidden"
    >
      <h2 id="range-share-heading" className="shrink-0 text-sm text-stone-600">
        このページを共有する
      </h2>
      <ul className="flex flex-wrap gap-x-6 gap-y-1" role="list">
        {rangeShareLinks(url, title).map((link) => (
          <li key={link.label}>
            <a href={link.href} target="_blank" rel="noopener noreferrer" className={shareAction}>
              {link.label}
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
          </li>
        ))}
        <li>
          <CopyLinkButton url={url} className={shareAction} />
        </li>
      </ul>
    </section>
  );
}
