import { NewsView, newsMetadata } from '@/app/_shooting-range/_views/news';

export const metadata = newsMetadata('en');

/** お知らせの一覧をサーバーで作り直す間隔（秒）。施設トップと同じ（lib/range-notice-snapshot.ts） */
export const revalidate = 600;

export default function Page() {
  return <NewsView locale="en" />;
}
