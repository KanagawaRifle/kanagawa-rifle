'use client';

import { usePathname } from 'next/navigation';

/** 射撃場のページ（/shooting-range 以下）か */
export function isRangePath(pathname: string | null): boolean {
  return pathname === '/shooting-range' || (pathname?.startsWith('/shooting-range/') ?? false);
}

/**
 * ページに合わせて、協会のヘッダー・フッターと射撃場のヘッダー・フッターを出し分ける
 *
 * 射撃場のページは施設案内のデザイン（app/_shooting-range/_components/range-site-header.tsx など）にし、
 * ほかのページは協会のサイトのデザイン（components/header.tsx・footer.tsx）のままにする。
 * どちらもサーバーで描いた部品を受け取るだけなので、ブラウザに送るコードはパスを見る分だけ増える。
 * 静的に書き出すときもパスは決まっているので、HTML には該当する方だけが入る。
 */
export function SiteChrome({ site, range }: { site: React.ReactNode; range: React.ReactNode }) {
  return isRangePath(usePathname()) ? range : site;
}
