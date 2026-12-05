import { cn } from '@/lib/utils';

interface RangeSectionProps {
  /** 見出しの id。ページ内リンクの移動先にもなる */
  id: string;
  title: string;
  /** 見出しを視覚的に隠す */
  hideTitle?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * 見出し付きのセクション
 *
 * 見出しは公共施設の案内ページに多い、左に色の帯を付けた形にする。
 * 上端に残るナビゲーションに見出しが隠れないよう、移動先に余白を取る。
 */
export function RangeSection({ id, title, hideTitle = false, className, children }: RangeSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn('scroll-mt-16', className)}>
      <h2
        id={`${id}-heading`}
        className={cn(
          hideTitle
            ? 'sr-only'
            : "border-range-800 mb-4 border-l-[6px] bg-stone-100 px-3 py-2 [font-feature-settings:'palt'] text-lg font-bold [word-break:auto-phrase] text-stone-900 sm:text-xl",
        )}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
