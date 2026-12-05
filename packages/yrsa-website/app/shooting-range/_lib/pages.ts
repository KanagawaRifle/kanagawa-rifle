/**
 * 射撃場セクションのページ。ナビゲーション・見出し・パンくずで共有する
 *
 * label は広い画面のナビゲーションと読み上げに、shortLabel は幅 768px 未満のナビゲーションに使う
 * （幅 360px の端末でも6つが1行に収まるようにする。shortLabel は label に含まれる語にする）。
 */
export const rangePages = {
  overview: {
    href: '/shooting-range',
    label: '施設トップ',
    shortLabel: 'トップ',
    heading: 'くりはま花の国エアライフル射撃場',
  },
  beamRifle: {
    href: '/shooting-range/beam-rifle',
    label: 'ビームライフル体験',
    shortLabel: '体験',
    heading: 'ビームライフル射撃体験',
  },
  guide: { href: '/shooting-range/guide', label: '利用案内・料金', shortLabel: '利用案内', heading: '利用案内・料金' },
  competitions: {
    href: '/shooting-range/competitions',
    label: '大会・教室',
    shortLabel: '大会',
    heading: '大会・教室',
  },
  access: {
    href: '/shooting-range/access',
    label: 'アクセス・駐車場',
    shortLabel: 'アクセス',
    heading: 'アクセス・駐車場',
  },
  news: { href: '/shooting-range/news', label: 'お知らせ', shortLabel: 'お知らせ', heading: 'お知らせ' },
} as const;

export type RangePageKey = keyof typeof rangePages;

/**
 * 施設トップの目的別の入口（初めての体験・一般練習・大会・アクセス）
 *
 * 利用者ごとに同じ内容を繰り返す節は作らず、各ページへの入口だけを置く。
 */
export const rangeEntries = [
  { page: 'beamRifle', label: '初めて体験する', note: '予約不要・料金・体験できる日' },
  { page: 'guide', label: '一般練習で利用する', note: '開場時間・料金・利用の流れ' },
  { page: 'competitions', label: '大会に参加する', note: '日程・申込締切・要項・成績' },
  { page: 'access', label: 'アクセス・駐車場', note: '満車のとき・券売機と受付' },
] as const satisfies readonly { page: RangePageKey; label: string; note: string }[];
