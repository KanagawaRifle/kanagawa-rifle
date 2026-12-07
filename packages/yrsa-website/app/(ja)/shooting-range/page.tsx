import { OverviewView, overviewMetadata } from '@/app/_shooting-range/_views/overview';

export const metadata = overviewMetadata('ja');

/**
 * お知らせ（臨時休場・利用制限）の一覧をサーバーで作り直す間隔（秒）。lib/range-notice-snapshot.ts の NOTICE_SNAPSHOT_REVALIDATE と同じ値
 *
 * ブラウザで予定表を読めないときも、この間隔で作り直した一覧が HTML に入っている（Next.js の設定は数値で直接書く決まり）。
 */
export const revalidate = 600;

export default function Page() {
  return <OverviewView locale="ja" />;
}
