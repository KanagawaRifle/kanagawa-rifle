import { siteConfig } from '@/lib/config';

import { CopyLinkButton } from './copy-link-button';
import { secondaryAction } from '../_lib/styles';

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

const shareAction = `${secondaryAction} w-full text-center`;

/**
 * 「このページを共有する」の節。各ページの本文の最後（射撃場へのお問い合わせの上）に置く
 *
 * 射撃場のページの決まりに合わせ、各社のロゴや色は使わず、サービスの名前を文字で書いたボタンを並べる。
 * 幅 640px 未満では2列×2行、それより広い画面では4つを1行に並べ、どれも同じ幅にする。
 */
export function RangeShare({ path, title }: RangeShareProps) {
  const url = new URL(path, siteConfig.baseUrl).href;
  return (
    <section aria-labelledby="range-share-heading" className="border-t border-stone-300 pt-6">
      <h2 id="range-share-heading" className="font-bold text-stone-900">
        このページを共有する
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="list">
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
