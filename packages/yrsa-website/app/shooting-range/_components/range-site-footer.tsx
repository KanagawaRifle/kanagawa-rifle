import Link from 'next/link';

import { siteConfig } from '@/lib/config';

import { rangePages } from '../_lib/pages';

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
  'inline-flex min-h-6 items-center text-range-100 underline underline-offset-2 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none';

/**
 * 射撃場のページのサイトのフッター（協会のフッターの代わりに出す。components/site-chrome.tsx）
 *
 * 施設案内のデザインに合わせ、濃い緑の帯に協会の事務局・射撃場のページ・協会のページへのリンクを置く。
 * 射撃場の連絡先は、すぐ上の「射撃場へのお問い合わせ」（range-contact.tsx）にあるので繰り返さない。
 */
export function RangeSiteFooter() {
  return (
    <footer className="font-range bg-range-900 text-range-100">
      <div className="container mx-auto max-w-4xl px-4 py-8 sm:py-10">
        <div className="grid gap-8 text-sm leading-relaxed sm:grid-cols-3">
          <div>
            <p className="text-base font-bold text-white">{siteConfig.name}</p>
            <p className="mt-2">事務局</p>
            <address className="not-italic">
              〒{siteConfig.postalCode} {siteConfig.address}
            </address>
            <p>
              TEL{' '}
              <a href={`tel:${siteConfig.telephone}`} className={`${footerLink} tabular-nums`}>
                {siteConfig.telephone}
              </a>
            </p>
          </div>
          <nav aria-labelledby="range-footer-range">
            <h2 id="range-footer-range" className="font-bold text-white">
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
            <h2 id="range-footer-association" className="font-bold text-white">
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
        <p className="text-range-200 mt-8 border-t border-white/15 pt-4 text-xs">© {siteConfig.name}</p>
      </div>
    </footer>
  );
}
