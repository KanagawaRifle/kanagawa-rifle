/** 射撃場セクションのページ。ナビゲーション・見出し・パンくずで共有する */
export const rangePages = {
  overview: { href: '/shooting-range', label: '施設概要', heading: 'くりはま花の国エアライフル射撃場' },
  guide: { href: '/shooting-range/guide', label: '利用案内・料金', heading: '利用案内・料金' },
  beamRifle: { href: '/shooting-range/beam-rifle', label: '射撃体験', heading: 'ビームライフル射撃体験' },
  access: { href: '/shooting-range/access', label: 'アクセス', heading: 'アクセス・駐車場' },
} as const;

export type RangePageKey = keyof typeof rangePages;
