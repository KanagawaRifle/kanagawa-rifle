import Link from 'next/link';

import type { Locale } from '@/lib/i18n';

import { rangePages } from '../_lib/pages';
import { inlineLink } from '../_lib/styles';

/**
 * 予定表を読めないとき（API の障害・時間切れ・JavaScript が動かないとき）に、お知らせのページへ案内する一文
 *
 * お知らせのページには、サーバーで同じ予定表から作った臨時休場・利用制限の一覧が、いつの予定表かとともに入っている
 * （lib/range-notice-snapshot.ts）。ブラウザで予定表を読めなくても、直近の臨時休場は確かめられる。
 */
export function NoticesFallback({ locale }: { locale: Locale }) {
  const href = rangePages[locale].news.href;
  return locale === 'ja' ? (
    <>
      直近の臨時休場・大会による利用の制限は
      <Link href={href} className={inlineLink}>
        お知らせ
      </Link>
      でも確かめられます。
    </>
  ) : (
    <>
      Upcoming temporary closures and restrictions for competitions are also listed under{' '}
      <Link href={href} className={inlineLink}>
        Notices
      </Link>
      .{' '}
    </>
  );
}
