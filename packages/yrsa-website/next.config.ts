import type { NextConfig } from 'next';

/**
 * Security headers for the application
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/headers
 */
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

const nextConfig: NextConfig = {
  // next dev が AGENTS.md を自動生成しないようにする（生成済みのものは次回起動時に Next.js が取り除く）
  agentRules: false,
  // Vercel の immutable assets を使わない。scripts/add-compile-hints.ts がビルド後に JavaScript の先頭へ1行足すが、
  // immutable assets では Turbopack が書き換え前の内容から付けたハッシュで配布物を扱い、内容と合わなくなるため
  supportsImmutableAssets: false,
  experimental: {
    // ルートのレイアウトが日本語（app/(ja)）と英語（app/(en)）の2つあるので、どちらにも当たらない URL の 404 を
    // app/global-not-found.tsx で返す
    globalNotFound: true,
  },
  // API ルートを動的に動作させるため output: "export" は使用しない
  // ページは generateStaticParams で静的生成される
  images: {
    unoptimized: true,
  },
  // 射撃場の共有画像（app/api/ogp）は射場の写真を public からファイルとして読む。public のファイルは関数に含まれないので、明示して含める
  outputFileTracingIncludes: {
    '/api/ogp': ['./public/images/shooting-range/hero-2x.jpg'],
  },
  // 英語の案内は射撃場のページだけなので、/en は英語の施設トップへ送る（恒久的にはしない。英語のページが増えたら /en を作る）
  async redirects() {
    return [{ source: '/en', destination: '/en/shooting-range', permanent: false }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

const config = async () => {
  if (process.env.ANALYZE === 'true') {
    const bundleAnalyzer = (await import('@next/bundle-analyzer')).default as (options: {
      enabled: boolean;
    }) => (config: NextConfig) => NextConfig;
    return bundleAnalyzer({ enabled: true })(nextConfig);
  }
  return nextConfig;
};

export default config;
