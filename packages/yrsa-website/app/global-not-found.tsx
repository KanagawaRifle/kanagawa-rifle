import type { Metadata } from 'next';

import './globals.css';
import { Footer, Header } from '@/components';
import { SkipLink } from '@/components/skip-link';
import { siteConfig } from '@/lib/config';

import NotFound from './(ja)/not-found';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.baseUrl),
  title: `ページが見つかりません | ${siteConfig.name}`,
  description: 'お探しのページは見つかりませんでした。',
};

/**
 * どのページにも当たらない URL の 404 ページ
 *
 * 日本語のページ（app/(ja)/layout.tsx）と英語の射撃場のページ（app/(en)/layout.tsx）でルートのレイアウトを分けたので、
 * どちらのレイアウトにも属さない URL はここで返す（Next.js の globalNotFound）。レイアウトを通らないので、
 * 書体・色の CSS とヘッダー・フッターをここで読み込む。中身は協会のサイトの 404（app/(ja)/not-found.tsx）と同じ。
 */
export default function GlobalNotFound() {
  return (
    <html lang="ja">
      <body className="antialiased">
        <SkipLink target="main-content" />
        <Header />
        <main id="main-content">
          <NotFound />
        </main>
        <Footer />
      </body>
    </html>
  );
}
