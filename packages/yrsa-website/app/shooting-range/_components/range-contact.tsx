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

/** 射撃場への問い合わせ先 */
export function RangeContact() {
  return (
    <section aria-labelledby="range-contact-heading" className="mt-auto border-t border-stone-300 bg-stone-50">
      <div className="container mx-auto max-w-4xl px-4 py-6">
        <h2 id="range-contact-heading" className="text-base font-bold text-stone-900">
          射撃場へのお問い合わせ
        </h2>
        <p className="mt-0.5 text-sm text-stone-600">{shootingRange.name}</p>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="font-medium text-stone-700">所在地</dt>
          <dd className="text-stone-900">
            <address className="inline not-italic">
              〒{shootingRange.address.postalCode} {shootingRangeAddress}
            </address>
            <a href={shootingRangeMapUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} ml-2`}>
              地図を開く
              <ExternalLink aria-hidden="true" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" />
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
          </dd>
          <dt className="font-medium text-stone-700">電話・FAX（直通）</dt>
          <dd>
            <a href={`tel:${shootingRange.telephone}`} className={`${linkClass} tabular-nums`}>
              {shootingRange.telephone}
            </a>
          </dd>
          <dt className="font-medium text-stone-700">メール</dt>
          <dd>
            <a href={`mailto:${shootingRange.email}`} className={`${linkClass} break-all`}>
              {shootingRange.email}
            </a>
          </dd>
          <dt className="font-medium text-stone-700">公園・駐車場</dt>
          <dd className="text-stone-900">
            {parkManagement.office.name}{' '}
            <a href={`tel:${parkManagement.office.telephone}`} className={`${linkClass} tabular-nums`}>
              {parkManagement.office.telephone}
            </a>
            <span className="text-stone-600">（{parkManagement.office.hours}）</span>
          </dd>
        </dl>
        <p className="mt-4 text-xs text-stone-600">
          設置：{parkManagement.owner}
          <br />
          公園の指定管理者：{parkManagement.manager}
          <br />
          掲載情報の更新日：<time dateTime={infoUpdatedAt}>{formatDate(infoUpdatedAt)}</time>
        </p>
      </div>
    </section>
  );
}
