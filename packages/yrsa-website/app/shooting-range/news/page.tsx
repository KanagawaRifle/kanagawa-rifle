import Link from 'next/link';

import {
  parkLinks,
  parkSiteLabel,
  shootingRange,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
} from '@/lib/shooting-range';

import { JsonLd } from '../_components/json-ld';
import { RangeHeader } from '../_components/range-header';
import { RangeNotices } from '../_components/range-notices';
import { RangeSection } from '../_components/range-section';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, noteList } from '../_lib/styles';

const title = 'お知らせ（臨時休場・大会による利用の制限）【くりはま花の国エアライフル射撃場】';
const description = `${shootingRange.name}（神奈川県横須賀市）のお知らせ。臨時休場・臨時開場、大会の日の一般練習・ビームライフル体験への影響、射撃場からのお知らせを、今日から2か月先まで掲載します。`;

export const metadata = createRangeMetadata({
  path: rangePages.news.href,
  title,
  description,
  ogImage: { title: 'お知らせ', subtitle: '臨時休場・大会による利用の制限' },
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    shootingRangeWebPageSchema({ path: rangePages.news.href, name: title, description }),
    shootingRangePlaceSchema(),
  ],
};

export default function ShootingRangeNewsPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RangeHeader current="news" eyebrow={shootingRange.name} />

      <div className="container mx-auto max-w-4xl space-y-14 px-4 pt-6 pb-12 sm:space-y-16 sm:pt-8">
        <RangeSection id="notices" title="現在のお知らせ">
          <p className="mb-3 text-sm leading-relaxed text-stone-700">
            臨時休場・臨時開場、大会の日の一般練習・ビーム体験への影響と、射撃場からのお知らせです。今日から2か月先までを載せ、期間の終わったお知らせは表示しません。
          </p>
          <RangeNotices reserveClass="min-h-[36rem]" />
          <ul className={noteList}>
            <li>
              日ごとの一般練習・ビーム体験の可否は、
              <Link href={`${rangePages.overview.href}#days`} className={inlineLink}>
                日ごとの利用案内
              </Link>
              で日付を選ぶと確かめられます。
            </li>
            <li>
              荒天などの臨時休場は、
              <a href={parkLinks.news} target="_blank" rel="noopener noreferrer" className={inlineLink}>
                {parkSiteLabel}のお知らせ
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
              でもお知らせします。
            </li>
          </ul>
        </RangeSection>
      </div>
    </>
  );
}
