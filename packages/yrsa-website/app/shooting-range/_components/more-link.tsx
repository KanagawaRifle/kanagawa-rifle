import Link from 'next/link';

import { ArrowRightIcon, ExternalLinkIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

const moreLinkClass =
  'group focus-visible:ring-range-600 inline-flex min-h-11 items-center gap-2 font-bold text-stone-900 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none';

/**
 * 節の終わりなどに単独で置く「詳しく見る」のリンク。太めの墨色の文字に、公園のピンクの矢印を添える
 *
 * 小さな下線付きのリンクを節の終わりに並べると、自治体のサイトのように見えた（2026-12-07）。
 * 目的別の入口と同じく矢印で行き先を示し、指したときに下線を引く。矢印は読み上げない。
 * ほかのサイト（公園・警察など）へのリンクは external を付ける。新しいタブで開き、矢印の代わりに外へ出る印を添える。
 * newTabLabel は、読み上げで行き先の後ろに添える言葉（既定は「（新しいタブで開きます）」）。
 */
export function MoreLink({
  href,
  children,
  className,
  external = false,
  newTabLabel = '（新しいタブで開きます）',
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  external?: boolean;
  newTabLabel?: string;
}) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cn(moreLinkClass, className)}>
        {children}
        <ExternalLinkIcon className="text-park-700 h-[0.9em] w-[0.9em] shrink-0" />
        <span className="sr-only">{newTabLabel}</span>
      </a>
    );
  }
  return (
    <Link href={href} className={cn(moreLinkClass, className)}>
      {children}
      <ArrowRightIcon className="text-park-700 h-[1em] w-[1em] shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}
