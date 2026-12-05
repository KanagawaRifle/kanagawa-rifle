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
 * 見出しは大きめの文字の左に施設の色の太い縦線を付ける。下に線は引かず、続く表や一覧の上の罫線で区切る（線が二重にならない）。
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
            : "border-range-800 mb-4 border-l-[6px] pl-3 [font-feature-settings:'palt'] text-xl leading-snug font-bold [word-break:auto-phrase] text-stone-900 sm:text-2xl",
        )}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
