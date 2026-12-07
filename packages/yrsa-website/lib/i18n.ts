/**
 * サイトの言語
 *
 * 日本語は今までどおり言語の接頭辞のない URL（/shooting-range）、ほかの言語は先頭に言語の名前を付けた URL（/en/shooting-range）にする。
 * 英語の案内があるのは射撃場のページだけで、協会のページは日本語だけ。
 * 言語を足すときは locales に足し、各ページの文言の表（Record<Locale, …>）を埋める（型検査で抜けが分かる）。
 */
export const locales = ['ja', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ja';

/** 言語の切り替えのリンクの文字。切り替え先の言語で書く */
export const localeNames: Record<Locale, string> = { ja: '日本語', en: 'English' };

/** OGP の og:locale */
export const ogLocales: Record<Locale, string> = { ja: 'ja_JP', en: 'en_US' };

/** 日付・数の書式（Intl） */
export const intlLocales: Record<Locale, string> = { ja: 'ja-JP', en: 'en-US' };

/** /shooting-range/guide → /en/shooting-range/guide（日本語はそのまま） */
export function localizePath(locale: Locale, path: string): string {
  if (locale === defaultLocale) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/** URL のパスの言語（先頭が /en なら英語、それ以外は日本語） */
export function localeOfPath(pathname: string | null | undefined): Locale {
  const first = pathname?.split('/')[1];
  return locales.find((locale) => locale !== defaultLocale && locale === first) ?? defaultLocale;
}

/** /en/shooting-range/guide → /shooting-range/guide（言語の接頭辞を外す） */
export function unlocalizePath(pathname: string): string {
  const locale = localeOfPath(pathname);
  if (locale === defaultLocale) return pathname;
  return pathname.slice(locale.length + 1) || '/';
}
