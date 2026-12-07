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
  /** 読み上げで伝えるパンくずの名前（既定は「パンくずリスト」） */
  label?: string;
  /** サイトのトップの言語（ページの言語と違うとき。英語のページから日本語の協会トップへ案内するときなど） */
  homeLang?: string;
  /**
   * 色。quiet は灰色の文字と下線のリンクで控えめに置くとき。inverse は濃い色の面の上に白い文字で置くとき
   * （射撃場のページの見出しの帯。app/globals.css の公園のピンク park-700 の上で 4.5:1 を超える色）
   */
  tone?: 'default' | 'quiet' | 'inverse';
  className?: string;
  /**
   * リンク先を画面に入ったときに先読みするか（Next.js の Link の prefetch）。射撃場のページは false にし、
   * 協会トップなど射撃場の外のページを開くたびに読み込まない（射撃場のページの転送量が 40KiB ほど増えていた）
   */
  prefetch?: boolean;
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
  inverse: {
    link: 'text-white underline decoration-white/50 underline-offset-[0.2em] hover:decoration-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none',
    separator: 'text-park-200',
    current: 'text-park-100',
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
export function Breadcrumb({
  items,
  current,
  homeLabel = 'ホーム',
  label = 'パンくずリスト',
  homeLang,
  tone = 'default',
  className,
  prefetch,
}: BreadcrumbProps) {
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
      <nav aria-label={label} className={cn('text-sm', className)}>
        <ol className="flex flex-wrap items-center gap-1">
          {allItems.map((item, index) => (
            <li key={item.href} className="flex items-center">
              <Link
                href={item.href}
                className={colors.link}
                prefetch={prefetch}
                hrefLang={index === 0 ? homeLang : undefined}
              >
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
