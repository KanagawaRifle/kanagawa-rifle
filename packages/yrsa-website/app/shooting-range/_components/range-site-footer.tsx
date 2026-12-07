import Link from 'next/link';

import { siteConfig } from '@/lib/config';

import { rangePages } from '../_lib/pages';
import { pageContainer } from '../_lib/styles';

/**
 * 協会のサイトのページ（協会のヘッダーのメニューと同じ行き先）
 *
 * /links は「リンク」だけでは行き先が分からない（Lighthouse の link-text も説明のないリンクとみなす）ので「リンク集」と書く。
 */
const associationPages = [
  { href: '/', label: '協会トップ' },
  { href: '/about', label: '協会紹介' },
  { href: '/competitions', label: '競技会' },
  { href: '/projects', label: '年間予定' },
  { href: '/links', label: 'リンク集' },
] as const;

const footerLink =
  'inline-flex min-h-6 items-center text-park-100 underline decoration-transparent underline-offset-4 hover:text-white hover:decoration-current focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none';

const footerHeading = 'text-xs text-park-200';

/**
 * 射撃場のページのサイトのフッター（協会のフッターの代わりに出す。components/site-chrome.tsx）
 *
 * 公園のピンクの深い色（park-900）の面に協会の事務局・射撃場のページ・協会のページへのリンクを置く。
 * 射撃場の連絡先は、すぐ上の「射撃場へのお問い合わせ」（range-contact.tsx）にあるので繰り返さない。
 */
export function RangeSiteFooter() {
  return (
    // 印刷では出さない（ページの一覧のリンクだけで、射撃場の連絡先は本文の終わりの「射撃場へのお問い合わせ」にある）
    <footer className="font-range bg-park-900 text-park-100 antialiased print:hidden">
      <div className={`${pageContainer} py-10 sm:py-12`}>
        <div className="grid gap-8 text-sm leading-relaxed sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-bold text-white">{siteConfig.name}</p>
            <p className="mt-2">事務局</p>
            <address className="not-italic">
              〒{siteConfig.postalCode} {siteConfig.address}
            </address>
            {/* 文の中のリンクなので、色だけでなく下線でも周りの文字と分ける（axe の link-in-text-block） */}
            <p>
              TEL{' '}
              <a
                href={`tel:${siteConfig.telephone}`}
                className={`${footerLink} whitespace-nowrap tabular-nums underline underline-offset-4`}
              >
                {siteConfig.telephone}
              </a>
            </p>
          </div>
          <nav aria-labelledby="range-footer-range">
            <h2 id="range-footer-range" className={footerHeading}>
              射撃場のご案内
            </h2>
            <ul className="mt-2 space-y-1">
              {Object.values(rangePages).map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className={footerLink}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="range-footer-association">
            <h2 id="range-footer-association" className={footerHeading}>
              協会のページ
            </h2>
            <ul className="mt-2 space-y-1">
              {associationPages.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className={footerLink}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="text-park-200 mt-10 border-t border-white/15 pt-4 text-xs">© {siteConfig.name}</p>
      </div>
    </footer>
  );
}
