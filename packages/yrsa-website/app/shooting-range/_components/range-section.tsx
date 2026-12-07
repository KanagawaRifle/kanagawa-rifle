import { cn } from '@/lib/utils';

import { sectionAnchor, sectionBand, sectionBandPark, sectionHeading } from '../_lib/styles';

interface RangeSectionProps {
  /** 見出しの id。ページ内リンクの移動先にもなる */
  id: string;
  title: string;
  /**
   * 画面の幅いっぱいの面に置く。true は薄い灰色（料金・よくある質問など、調べて読む節）。灰色の面の節を続けて置かない
   *
   * 'park' は公園のピンクの面（ページの主役の節。1ページに1つ）。
   */
  band?: boolean | 'park';
  className?: string;
  children: React.ReactNode;
}

/**
 * 見出し付きのセクション
 *
 * 見出しを上に置き、余白を空けて内容を続ける。見出しに縦線・部分的な下線・下の罫線は付けない。
 * 中の表や一覧は、それぞれ上端に細い罫線を引く。band を付けると、画面の幅いっぱいの薄い灰色の面に置く。
 * 上端に残るページ切り替えに見出しが隠れないよう、移動先に余白を取る。
 * 見出しがページ切り替えの下へ隠れると、節の名前をページ切り替えの下の細い帯に出す（data-range-section。range-section-bar.tsx）。
 */
export function RangeSection({ id, title, band = false, className, children }: RangeSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      data-range-section=""
      className={cn(sectionAnchor, band === 'park' ? sectionBandPark : band && sectionBand, className)}
    >
      <h2 id={`${id}-heading`} className={cn(sectionHeading, 'mb-6 sm:mb-10', band !== 'park' && 'text-stone-900')}>
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
