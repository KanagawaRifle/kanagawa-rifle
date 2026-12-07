import { type ApplicationContacts as Contacts, contactEntries } from '@/lib/competition-series';
import type { Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

import { compactLink } from '../_lib/styles';

/**
 * 大会の申込先（電話・FAX・メール）。lib/competition-series.ts の contacts から描く
 *
 * 申込方法に挙げていない方法の宛先は出さない（電話を挙げていない大会に電話番号を並べると、電話で申し込めると読まれる）。
 * FAX は押しても送れないので、番号を文字で出す。
 */
export function ApplicationContacts({
  locale,
  contacts,
  className,
}: {
  locale: Locale;
  contacts: Contacts | undefined;
  className?: string;
}) {
  const entries = contactEntries(contacts, locale);
  if (entries.length === 0) return null;
  return (
    <ul className={cn('space-y-0.5', className)}>
      {entries.map((entry) => (
        <li key={entry.label} className="[overflow-wrap:anywhere]">
          {entry.label}
          {locale === 'ja' ? '：' : ': '}
          {entry.href ? (
            <a href={entry.href} className={cn(compactLink, 'tabular-nums')}>
              {entry.value}
            </a>
          ) : (
            <span className="tabular-nums">{entry.value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
