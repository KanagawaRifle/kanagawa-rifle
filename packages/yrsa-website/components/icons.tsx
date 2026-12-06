/**
 * サーバーで描くだけのアイコン（JavaScript を送らない）
 *
 * lucide-react 1.x のアイコンは "use client" のコンポーネントなので、サーバーコンポーネントで使っても
 * ブラウザに lucide-react のコードが送られ、ハイドレーションの対象になる。
 * 全ページに出るヘッダー・フッター・パンくずと射撃場のページでは、同じ形の SVG をここから使う。
 *
 * 図形は Lucide（https://lucide.dev）のもの。
 * ISC License, Copyright (c) 2026 Lucide Icons and Contributors.
 * Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby
 * granted, provided that the above copyright notice and this permission notice appear in all copies.
 */

interface IconProps {
  className?: string;
}

function Svg({
  className,
  children,
  strokeWidth = 2,
}: IconProps & { children: React.ReactNode; strokeWidth?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function PhoneIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
    </Svg>
  );
}

export function NavigationIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </Svg>
  );
}

export function ExternalLinkIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </Svg>
  );
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m9 18 6-6-6-6" />
    </Svg>
  );
}

export function ChevronUpIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m18 15-6-6-6 6" />
    </Svg>
  );
}

/**
 * 行き先を示す矢印（射撃場のページの「詳しく見る」のリンク・目的別の入口・ページ内の目次・月の切り替え）
 *
 * 文字の「→」「↓」は端末の書体で形が変わり、Windows の游ゴシックでは細く長い矢印になって、太字のリンクの横で弱く見えた
 * （2026-12-07）。どの端末でも同じ形・太さにするため SVG で描き、太字に合わせて線を少し太くする。大きさは文字に合わせて 1em 前後にする。
 */
export function ArrowRightIcon({ className }: IconProps) {
  return (
    <Svg className={className} strokeWidth={2.5}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </Svg>
  );
}

export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <Svg className={className} strokeWidth={2.5}>
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </Svg>
  );
}

export function ArrowDownIcon({ className }: IconProps) {
  return (
    <Svg className={className} strokeWidth={2.5}>
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </Svg>
  );
}
