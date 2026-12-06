import { ExternalLinkIcon } from '@/components/icons';
import {
  formatDate,
  infoUpdatedAt,
  parkManagement,
  shootingRange,
  shootingRangeAddress,
  shootingRangeMapEmbedUrl,
  shootingRangeMapUrl,
} from '@/lib/shooting-range';

import { inlineLink, pageContainer, phoneLink, sectionHeading } from '../_lib/styles';

/**
 * 射撃場への問い合わせ先と地図。各ページの本文の後（サイトのフッターの上）に置く
 *
 * 施設のサイトの終わりに所在地の地図を置き、どのページからでも場所と連絡先が分かるようにする。
 * 左に施設名・住所・電話番号（大きく）・メール・公園の問い合わせ先、右に地図を置く。
 * 地図は幅 640px 以上でだけ出し（狭い画面では地図の下端のボタンが詰まり、押しやすい大きさに届かない。access/page.tsx）、
 * 遅延読み込みにする。アクセス・駐車場のページは本文の先頭に地図があるので、ここでは出さない（data-range-map）。
 */
export function RangeContact() {
  return (
    <section aria-labelledby="range-contact-heading" className="mt-auto bg-white">
      <div className={`${pageContainer} pb-16 sm:pb-20`}>
        <div>
          <h2 id="range-contact-heading" className={`${sectionHeading} mb-5 text-stone-900 sm:mb-7`}>
            {/* 狭い画面では「射撃場への」と「お問い合わせ」の間で折り返す */}
            <span className="inline-block">射撃場への</span>
            <span className="inline-block">お問い合わせ</span>
          </h2>

          <div className="min-w-0">
            <div className="grid gap-x-12 gap-y-8 border-t border-stone-300 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className="grid content-start gap-6 md:grid-cols-2 md:gap-12 lg:grid-cols-1 lg:gap-7">
                <div>
                  <p className="font-bold tracking-[0.04em] text-stone-900">{shootingRange.name}</p>
                  <address className="mt-1 text-sm leading-relaxed text-stone-800 not-italic">
                    〒{shootingRange.address.postalCode} {shootingRangeAddress}
                  </address>
                  <a
                    href={shootingRangeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${inlineLink} text-sm`}
                  >
                    地図を開く
                    <ExternalLinkIcon className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" />
                    <span className="sr-only">（新しいタブで開きます）</span>
                  </a>
                </div>

                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-stone-600">電話・FAX（射撃場直通）</dt>
                    <dd>
                      <a
                        href={`tel:${shootingRange.telephone}`}
                        className={`${phoneLink} inline-flex min-h-10 items-center text-[1.875rem] leading-none font-bold`}
                      >
                        {shootingRange.telephone}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-stone-600">メール</dt>
                    <dd>
                      <a href={`mailto:${shootingRange.email}`} className={`${inlineLink} break-all`}>
                        {shootingRange.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-stone-600">公園・駐車場について</dt>
                    <dd className="text-stone-900">
                      {parkManagement.office.name}{' '}
                      <a
                        href={`tel:${parkManagement.office.telephone}`}
                        className={`${inlineLink} whitespace-nowrap tabular-nums`}
                      >
                        {parkManagement.office.telephone}
                      </a>
                      <span className="text-stone-600">（{parkManagement.office.hours}）</span>
                    </dd>
                  </div>
                </dl>
              </div>

              <iframe
                className="hidden aspect-[2/1] w-full border border-stone-200 sm:block lg:aspect-auto lg:h-full lg:min-h-[20rem] [body:has(iframe[data-range-map])_&]:hidden"
                src={shootingRangeMapEmbedUrl}
                title={`${shootingRange.name}の地図`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* 項目ごとに途中で折り返さない（狭い画面で「くりはまフラワーパー」「トナーズ」のように名前が分かれない） */}
            <p className="mt-8 border-t border-stone-300 pt-4 text-xs leading-relaxed text-stone-600">
              <span className="inline-block">設置：{parkManagement.owner}</span>
              <span aria-hidden="true" className="mx-2 text-stone-400">
                ｜
              </span>
              <span className="inline-block">公園の指定管理者：{parkManagement.manager}</span>
              <span aria-hidden="true" className="mx-2 text-stone-400">
                ｜
              </span>
              <span className="inline-block">
                掲載情報の更新日：<time dateTime={infoUpdatedAt}>{formatDate(infoUpdatedAt)}</time>
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
