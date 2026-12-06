import { cn } from '@/lib/utils';

import { sectionBand, sectionBandGreen, sectionHeading } from '../_lib/styles';

interface RangeSectionProps {
  /** 見出しの id。ページ内リンクの移動先にもなる */
  id: string;
  title: string;
  /**
   * 画面の幅いっぱいの面に置く。true は薄い灰色（料金・よくある質問など、調べて読む節）。灰色の面の節を続けて置かない
   *
   * 'green' は施設の緑の面（ページの主役の節。1ページに1つ）。
   */
  band?: boolean | 'green';
  className?: string;
  children: React.ReactNode;
}

/**
 * 見出し付きのセクション
 *
 * 見出しを上に置き、余白を空けて内容を続ける。見出しに縦線・部分的な下線・下の罫線は付けない。
 * 中の表や一覧は、それぞれ上端に細い罫線を引く。band を付けると、画面の幅いっぱいの薄い灰色の面に置く。
 * 上端に残るページ切り替えに見出しが隠れないよう、移動先に余白を取る。
 */
export function RangeSection({ id, title, band = false, className, children }: RangeSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn('scroll-mt-16', band === 'green' ? sectionBandGreen : band && sectionBand, className)}
    >
      <h2 id={`${id}-heading`} className={cn(sectionHeading, 'mb-5 sm:mb-7', band !== 'green' && 'text-stone-900')}>
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
