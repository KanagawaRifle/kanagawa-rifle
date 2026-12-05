import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Metadata } from 'next';
import { describe, expect, it, vi } from 'vitest';

import { siteConfig, siteNames } from '@/lib/config';

import { metadata as englishRootMetadata } from '../(en)/layout';
import sitemap from '../sitemap';
import { metadata as rootMetadata } from './layout';
import { metadata as notFoundMetadata } from './not-found';
import { metadata as homeMetadata } from './page';

vi.mock('@/lib/env', () => ({
  env: { GOOGLE_CALENDAR_API_KEY: 'fixture', GOOGLE_CALENDAR_ID_MAIN: 'main', GOOGLE_CALENDAR_ID_ANNUAL: 'annual' },
}));

interface PageModule {
  metadata?: Metadata;
  generateMetadata?: (props: { params: Promise<Record<string, string>> }) => Promise<Metadata>;
  generateStaticParams?: () => Promise<Record<string, string>[]>;
}

/** app ディレクトリ（日本語のページの app/(ja) と英語のページの app/(en) の両方を調べる） */
const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/** ルートグループ（「(ja)」のような括弧の名前）は URL に入らない */
const isRouteGroup = (segment: string) => /^\(.+\)$/.test(segment);

function findPageFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return findPageFiles(fullPath);
    return entry.name === 'page.tsx' ? [fullPath] : [];
  });
}

/** app 以下の全ページについて、実際のパスとメタデータの組を集める */
async function collectPages() {
  const pages: { route: string; metadata: Metadata }[] = [];
  for (const file of findPageFiles(appDir)) {
    const segments = path
      .relative(appDir, path.dirname(file))
      .split(path.sep)
      .filter((segment) => segment && !isRouteGroup(segment));
    const route = `/${segments.join('/')}`;
    const page = (await import(file)) as PageModule;
    if (page.generateMetadata) {
      const paramsList = (await page.generateStaticParams?.()) ?? [];
      expect(paramsList.length, `${route} has no static params`).toBeGreaterThan(0);
      for (const params of paramsList) {
        const metadata = await page.generateMetadata({ params: Promise.resolve(params) });
        pages.push({ route: route.replace(/\[(\w+)\]/g, (_, key: string) => params[key]!), metadata });
      }
    } else {
      pages.push({ route, metadata: page.metadata ?? {} });
    }
  }
  return pages;
}

describe('canonical URLs', () => {
  it('are not fixed in the root layout, where every page would inherit them', () => {
    expect(rootMetadata.alternates?.canonical).toBeUndefined();
  });

  it('point every page at itself and cover every sitemap entry', async () => {
    const pages = await collectPages();
    expect(pages.length).toBeGreaterThan(20);
    for (const { route, metadata } of pages) {
      expect(metadata.alternates?.canonical, route).toBe(route);
    }

    const routes = new Set(pages.map((page) => page.route));
    for (const { url } of sitemap()) {
      const route = url.slice(siteConfig.baseUrl.length) || '/';
      expect(routes, url).toContain(route);
    }
  });
});

/** 英語のページ（/en 以下） */
const isEnglish = (route: string) => route === '/en' || route.startsWith('/en/');

/**
 * ルートレイアウトのテンプレートを当てた後のタイトル
 *
 * テンプレートは子のセグメントにだけ効くため、ルートと同じセグメントのトップページには当てない。
 * 英語のページは英語のルートレイアウト（app/(en)/layout.tsx）のテンプレートを当てる。
 */
function resolveTitle(route: string, title: Metadata['title']): string {
  if (title && typeof title === 'object' && 'absolute' in title) return title.absolute;
  if (typeof title !== 'string') throw new Error(`${route} has no title`);
  if (route === '/') return title;
  const { template } = (isEnglish(route) ? englishRootMetadata : rootMetadata).title as { template: string };
  return template.replace('%s', title);
}

describe('page titles', () => {
  it('name the site once, even with the root layout template applied', async () => {
    const pages = [...(await collectPages()), { route: '/_not-found', metadata: notFoundMetadata }];
    for (const { route, metadata } of pages) {
      const title = resolveTitle(route, metadata.title);
      const siteName = isEnglish(route) ? siteNames.en : siteConfig.name;
      expect(title.split(siteName).length - 1, `${route}: ${title}`).toBe(1);
    }
  });
});

describe('language versions', () => {
  it('link each range page to its Japanese and English versions, with Japanese as the default', async () => {
    // ページ切り替えの6ページとお問い合わせの、日本語と英語
    const pages = (await collectPages()).filter(({ route }) => route.includes('/shooting-range'));
    expect(pages).toHaveLength(14);
    for (const { route, metadata } of pages) {
      const japanese = route.replace(/^\/en/, '');
      expect(metadata.alternates?.languages, route).toEqual({
        ja: japanese,
        en: `/en${japanese}`,
        'x-default': japanese,
      });
      expect(metadata.openGraph?.locale, route).toBe(isEnglish(route) ? 'en_US' : 'ja_JP');
    }
  });

  it('lists both language versions in the sitemap with their alternates', () => {
    const entries = sitemap().filter(({ url }) => url.includes('/shooting-range'));
    expect(entries).toHaveLength(14);
    for (const { url, alternates } of entries) {
      const japanese = url.replace(`${siteConfig.baseUrl}/en`, siteConfig.baseUrl);
      expect(alternates?.languages, url).toMatchObject({ ja: japanese, 'x-default': japanese });
    }
  });
});

describe('X (Twitter) cards', () => {
  it('inherit only the card type from the root layout, so each page fills in its own text and image', () => {
    expect(rootMetadata.twitter).toEqual({ card: 'summary_large_image' });
  });

  it('keep the home page card text and image', () => {
    expect(homeMetadata.twitter).toMatchObject({
      title: 'ライフル射撃・射撃場なら横須賀市ライフル射撃協会【神奈川県】',
      images: ['/images/og-cover.jpg'],
    });
  });
});
