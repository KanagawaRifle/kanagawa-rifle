import { ExternalLink } from 'lucide-react';

import {
  formatDate,
  infoUpdatedAt,
  parkManagement,
  shootingRange,
  shootingRangeAddress,
  shootingRangeMapUrl,
} from '@/lib/shooting-range';

const linkClass =
  'text-range-700 underline underline-offset-2 hover:text-range-900 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/** 射撃場への問い合わせ先。電話番号を大きく出し、公園・駐車場の問い合わせ先と分ける */
export function RangeContact() {
  return (
    <section aria-labelledby="range-contact-heading" className="mt-auto border-t border-stone-300 bg-stone-100">
      <div className="container mx-auto max-w-4xl px-4 py-8 sm:py-10">
        <h2 id="range-contact-heading" className="text-lg font-bold text-stone-900">
          射撃場へのお問い合わせ
        </h2>

        <div className="mt-4 grid gap-6 md:grid-cols-2 md:gap-10">
          <div>
            <p className="font-bold text-stone-900">{shootingRange.name}</p>
            <address className="mt-1 text-sm leading-relaxed text-stone-800 not-italic">
              〒{shootingRange.address.postalCode} {shootingRangeAddress}
            </address>
            <a href={shootingRangeMapUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} text-sm`}>
              地図を開く
              <ExternalLink aria-hidden="true" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" />
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
          </div>

          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-stone-700">電話・FAX（射撃場直通）</dt>
              <dd>
                <a
                  href={`tel:${shootingRange.telephone}`}
                  className={`${linkClass} text-2xl font-bold tracking-wide tabular-nums no-underline hover:underline`}
                >
                  {shootingRange.telephone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-stone-700">メール</dt>
              <dd>
                <a href={`mailto:${shootingRange.email}`} className={`${linkClass} break-all`}>
                  {shootingRange.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-stone-700">公園・駐車場について</dt>
              <dd className="text-stone-900">
                {parkManagement.office.name}{' '}
                <a href={`tel:${parkManagement.office.telephone}`} className={`${linkClass} tabular-nums`}>
                  {parkManagement.office.telephone}
                </a>
                <span className="text-stone-600">（{parkManagement.office.hours}）</span>
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-6 border-t border-stone-300 pt-4 text-xs leading-relaxed text-stone-600">
          設置：{parkManagement.owner}
          <span aria-hidden="true" className="mx-2 text-stone-400">
            ｜
          </span>
          公園の指定管理者：{parkManagement.manager}
          <span aria-hidden="true" className="mx-2 text-stone-400">
            ｜
          </span>
          掲載情報の更新日：<time dateTime={infoUpdatedAt}>{formatDate(infoUpdatedAt)}</time>
        </p>
      </div>
    </section>
  );
}
