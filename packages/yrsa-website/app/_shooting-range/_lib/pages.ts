import { type Locale, locales, localizePath } from '@/lib/i18n';

/** 射撃場セクションのページのパス（日本語の URL。ほかの言語は先頭に言語の名前を付ける） */
const rangePagePaths = {
  overview: '/shooting-range',
  beamRifle: '/shooting-range/beam-rifle',
  guide: '/shooting-range/guide',
  competitions: '/shooting-range/competitions',
  access: '/shooting-range/access',
  news: '/shooting-range/news',
} as const;

export type RangePageKey = keyof typeof rangePagePaths;

export interface RangePage {
  href: string;
  /** 広い画面のナビゲーションと読み上げに使う名前 */
  label: string;
  /** 幅 768px 未満のナビゲーションに使う短い名前 */
  shortLabel: string;
  /** ページの見出し（h1） */
  heading: string;
}

/**
 * 射撃場セクションのページの名前。ナビゲーション・見出し・パンくずで共有する
 *
 * label は広い画面のナビゲーションと読み上げに、shortLabel は幅 768px 未満のナビゲーションに使う
 * （幅 360px の端末でも6つが1行に収まるようにする。日本語の shortLabel は label に含まれる語にする）。
 * 英語の label は、幅 1024〜1279px で左端の施設名と1行に並ぶよう短くし、見出し（heading）は略さずに書く。
 */
const rangePageTexts: Record<Locale, Record<RangePageKey, Omit<RangePage, 'href'>>> = {
  ja: {
    overview: { label: '施設トップ', shortLabel: 'トップ', heading: 'くりはま花の国エアライフル射撃場' },
    beamRifle: { label: 'ビームライフル体験', shortLabel: '体験', heading: 'ビームライフル射撃体験' },
    guide: { label: '利用案内・料金', shortLabel: '利用案内', heading: '利用案内・料金' },
    competitions: { label: '大会・教室', shortLabel: '大会', heading: '大会・教室' },
    access: { label: 'アクセス・駐車場', shortLabel: 'アクセス', heading: 'アクセス・駐車場' },
    news: { label: 'お知らせ', shortLabel: 'お知らせ', heading: 'お知らせ' },
  },
  en: {
    overview: { label: 'Home', shortLabel: 'Home', heading: 'Kurihama Flower Park Air Rifle Range' },
    beamRifle: { label: 'Beam Rifle', shortLabel: 'Try it', heading: 'Beam Rifle Shooting Experience' },
    guide: { label: 'Guide & Fees', shortLabel: 'Guide', heading: 'Guide & Fees' },
    competitions: { label: 'Competitions', shortLabel: 'Events', heading: 'Competitions & Classes' },
    access: { label: 'Access & Parking', shortLabel: 'Access', heading: 'Access & Parking' },
    news: { label: 'Notices', shortLabel: 'Notices', heading: 'Notices' },
  },
};

function pagesIn(locale: Locale): Record<RangePageKey, RangePage> {
  return Object.fromEntries(
    (Object.keys(rangePagePaths) as RangePageKey[]).map((key) => [
      key,
      { href: localizePath(locale, rangePagePaths[key]), ...rangePageTexts[locale][key] },
    ]),
  ) as Record<RangePageKey, RangePage>;
}

/** 射撃場セクションのページ（言語ごと）。rangePages.ja.guide.href → /shooting-range/guide、rangePages.en.guide.href → /en/shooting-range/guide */
export const rangePages = Object.fromEntries(locales.map((locale) => [locale, pagesIn(locale)])) as Record<
  Locale,
  Record<RangePageKey, RangePage>
>;

/**
 * ページ切り替えに出さない射撃場のページのパス（日本語の URL。ほかの言語は先頭に言語の名前を付ける）
 *
 * ページ切り替えは幅 360px でも1行に収まる6つに留める。お問い合わせは、各ページの下の「射撃場へのお問い合わせ」から開く。
 */
const rangeSubPagePaths = {
  contact: '/shooting-range/contact',
} as const;

export type RangeSubPageKey = keyof typeof rangeSubPagePaths;

/** 射撃場セクションのすべてのページ（ページ切り替えに出すページと出さないページ） */
export type RangeAnyPageKey = RangePageKey | RangeSubPageKey;

/** ページ切り替えに出さないページの見出し（h1。パンくずの最後の項目にも使う） */
const rangeSubPageHeadings: Record<Locale, Record<RangeSubPageKey, string>> = {
  ja: { contact: 'お問い合わせ' },
  en: { contact: 'Contact' },
};

/** ページ切り替えに出さないページ（言語ごと）。rangeSubPages.en.contact.href → /en/shooting-range/contact */
export const rangeSubPages = Object.fromEntries(
  locales.map((locale) => [
    locale,
    Object.fromEntries(
      (Object.keys(rangeSubPagePaths) as RangeSubPageKey[]).map((key) => [
        key,
        { href: localizePath(locale, rangeSubPagePaths[key]), heading: rangeSubPageHeadings[locale][key] },
      ]),
    ),
  ]),
) as Record<Locale, Record<RangeSubPageKey, Pick<RangePage, 'href' | 'heading'>>>;

/** ページ切り替えに出さないページ（rangeSubPages）か */
export function isRangeSubPage(page: RangeAnyPageKey): page is RangeSubPageKey {
  return Object.hasOwn(rangeSubPagePaths, page);
}

/** ページの URL（言語ごと） */
export function rangePageHref(locale: Locale, page: RangeAnyPageKey): string {
  return isRangeSubPage(page) ? rangeSubPages[locale][page].href : rangePages[locale][page].href;
}

/** ページの見出し（h1）。パンくずの最後の項目にも使う */
export function rangePageHeading(locale: Locale, page: RangeAnyPageKey): string {
  return isRangeSubPage(page) ? rangeSubPages[locale][page].heading : rangePages[locale][page].heading;
}

/** 日本語のページのパス（言語によらず同じページを指す。hreflang・サイトマップで言語ごとの URL を作るもと） */
export function rangePagePath(page: RangeAnyPageKey): string {
  return isRangeSubPage(page) ? rangeSubPagePaths[page] : rangePagePaths[page];
}

/**
 * 同じページの各言語の URL（hreflang。ページの link rel="alternate" とサイトマップ）。言語を指定しない検索（x-default）には日本語のページを出す
 */
export function rangeLanguageAlternates(page: RangeAnyPageKey): Record<string, string> {
  const path = rangePagePath(page);
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, localizePath(locale, path)])),
    'x-default': path,
  };
}

/**
 * 施設トップの目的別の入口（初めての体験・一般練習・大会・アクセス）
 *
 * 利用者ごとに同じ内容を繰り返す節は作らず、各ページへの入口だけを置く。行き先の中身を列挙した説明は添えない。
 */
export const rangeEntries: Record<Locale, readonly { page: RangePageKey; label: string }[]> = {
  ja: [
    { page: 'beamRifle', label: '初めて体験する' },
    { page: 'guide', label: '一般練習で利用する' },
    { page: 'competitions', label: '大会に参加する' },
    { page: 'access', label: 'アクセス・駐車場' },
  ],
  en: [
    { page: 'beamRifle', label: 'Try beam rifle shooting' },
    { page: 'guide', label: 'Practice at the range' },
    { page: 'competitions', label: 'Enter a competition' },
    { page: 'access', label: 'Access & parking' },
  ],
};
