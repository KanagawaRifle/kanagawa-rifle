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
 * 見出しは大きめの文字に下線を引き、線の左端だけを施設の色で太くする。
 * 上端に残るページ切り替えに見出しが隠れないよう、移動先に余白を取る。
 */
export function RangeSection({ id, title, hideTitle = false, className, children }: RangeSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn('scroll-mt-16', className)}>
      <h2
        id={`${id}-heading`}
        className={cn(
          hideTitle
            ? 'sr-only'
            : "after:bg-range-800 relative mb-5 border-b border-stone-300 pb-2.5 [font-feature-settings:'palt'] text-xl leading-snug font-bold [word-break:auto-phrase] text-stone-900 after:absolute after:-bottom-px after:left-0 after:h-[3px] after:w-14 sm:text-2xl",
        )}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
