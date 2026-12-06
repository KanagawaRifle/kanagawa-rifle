import Link from 'next/link';

import { siteConfig } from '@/lib/config';
import { cn } from '@/lib/utils';

import { ChevronRightIcon } from './icons';

export interface BreadcrumbItem {
  name: string;
  href: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** 現在のページ名 */
  current: string;
  /** サイトのトップの呼び名（既定は「ホーム」） */
  homeLabel?: string;
  /** 色。quiet は灰色の文字と下線のリンクで控えめに置くとき（射撃場のページの見出しの上） */
  tone?: 'default' | 'quiet';
  className?: string;
}

const toneClasses = {
  default: {
    link: 'text-blue-600 hover:text-blue-800 hover:underline',
    separator: 'text-gray-400',
    current: 'text-gray-600',
  },
  quiet: {
    link: 'text-stone-700 underline underline-offset-[0.2em] hover:text-stone-900 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:outline-none',
    separator: 'text-stone-400',
    current: 'text-stone-600',
  },
} as const;

/**
 * パンくずリストコンポーネント（JSON-LD構造化データ付き）
 *
 * Google検索結果にパンくずが表示されるようになります。
 *
 * @example
 * <Breadcrumb
 *   items={[{ name: "競技会", href: "/competitions" }]}
 *   current="月例会"
 * />
 */
export function Breadcrumb({ items, current, homeLabel = 'ホーム', tone = 'default', className }: BreadcrumbProps) {
  const colors = toneClasses[tone];
  const allItems = [{ name: homeLabel, href: '/' }, ...items];

  // JSON-LD BreadcrumbList スキーマ
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...allItems.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `${siteConfig.baseUrl}${item.href}`,
      })),
      {
        '@type': 'ListItem',
        position: allItems.length + 1,
        name: current,
      },
    ],
  };

  return (
    <>
      {/* JSON-LD 構造化データ */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* 視覚的なパンくずリスト */}
      <nav aria-label="パンくずリスト" className={cn('text-sm', className)}>
        <ol className="flex flex-wrap items-center gap-1">
          {allItems.map((item) => (
            <li key={item.href} className="flex items-center">
              <Link href={item.href} className={colors.link}>
                {item.name}
              </Link>
              <ChevronRightIcon className={cn('mx-1 h-4 w-4', colors.separator)} />
            </li>
          ))}
          <li>
            <span className={colors.current} aria-current="page">
              {current}
            </span>
          </li>
        </ol>
      </nav>
    </>
  );
}
