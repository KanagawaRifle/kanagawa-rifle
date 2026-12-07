import Link from 'next/link';

import { siteConfig, siteNames } from '@/lib/config';
import type { Locale } from '@/lib/i18n';

import { rangePages } from '../_lib/pages';
import { pageContainer } from '../_lib/styles';

/**
 * 協会のサイトのページ（協会のヘッダーのメニューと同じ行き先）
 *
 * /links は「リンク」だけでは行き先が分からない（Lighthouse の link-text も説明のないリンクとみなす）ので「リンク集」と書く。
 */
const associationPages = [
  { href: '/', label: { ja: '協会トップ', en: 'Association home' } },
  { href: '/about', label: { ja: '協会紹介', en: 'About the association' } },
  { href: '/competitions', label: { ja: '競技会', en: 'Competitions' } },
  { href: '/projects', label: { ja: '年間予定', en: 'Annual schedule' } },
  { href: '/links', label: { ja: 'リンク集', en: 'Links' } },
] as const satisfies readonly { href: string; label: Record<Locale, string> }[];

/**
 * 協会のページは日本語だけなので、英語のフッターでは見出しに「日本語」と書き、リンクに hrefLang="ja" を付ける。
 * 事務局の住所は環境変数で変えられる日本語の住所（siteConfig.address）のほか、英語の表記をここに持つ。
 */
const text = {
  ja: {
    office: '事務局',
    address: `〒${siteConfig.postalCode} ${siteConfig.address}`,
    rangeHeading: '射撃場のご案内',
    associationHeading: '協会のページ',
  },
  en: {
    office: 'Office',
    address: `c/o Sanroku Shoji, 2-2 Shioiri-cho, Yokosuka, Kanagawa ${siteConfig.postalCode}`,
    rangeHeading: 'Shooting range',
    associationHeading: 'Association pages (in Japanese)',
  },
} satisfies Record<Locale, unknown>;

const footerLink =
  'inline-flex min-h-6 items-center text-park-100 underline decoration-transparent underline-offset-4 hover:text-white hover:decoration-current focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none';

const footerHeading = 'text-xs text-park-200';

/**
 * 射撃場のページのサイトのフッター（協会のフッターの代わりに出す。components/site-chrome.tsx）
 *
 * 公園のピンクの深い色（park-900）の面に協会の事務局・射撃場のページ・協会のページへのリンクを置く。
 * 射撃場の連絡先は、すぐ上の「射撃場へのお問い合わせ」（range-contact.tsx）にあるので繰り返さない。
 */
export function RangeSiteFooter({ locale }: { locale: Locale }) {
  const t = text[locale];
  return (
    // 印刷では出さない（ページの一覧のリンクだけで、射撃場の連絡先は本文の終わりの「射撃場へのお問い合わせ」にある）
    <footer className="font-range bg-park-900 text-park-100 antialiased print:hidden">
      <div className={`${pageContainer} py-10 sm:py-12`}>
        <div className="grid gap-8 text-sm leading-relaxed sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-bold text-white">{siteNames[locale]}</p>
            <p className="mt-2">{t.office}</p>
            <address className="not-italic">{t.address}</address>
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
              {t.rangeHeading}
            </h2>
            <ul className="mt-2 space-y-1">
              {Object.values(rangePages[locale]).map((page) => (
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
              {t.associationHeading}
            </h2>
            <ul className="mt-2 space-y-1">
              {associationPages.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    hrefLang={locale === 'ja' ? undefined : 'ja'}
                    prefetch={locale === 'ja' ? undefined : false}
                    className={footerLink}
                  >
                    {page.label[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="text-park-200 mt-10 border-t border-white/15 pt-4 text-xs">© {siteNames[locale]}</p>
      </div>
    </footer>
  );
}
