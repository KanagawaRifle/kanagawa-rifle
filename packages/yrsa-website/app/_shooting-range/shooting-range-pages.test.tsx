import '@testing-library/jest-dom/vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { render, screen, within } from '@testing-library/react';
import type { Metadata } from 'next';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { rankListFiscalYears } from '@/lib/competition-series';
import { siteConfig } from '@/lib/config';
import { buildLlmsTxt } from '@/lib/llms';
import { provisionalPhotos } from '@/lib/provisional-photos';
import {
  accessSummary,
  airGunPermit,
  arrivalOrder,
  arrivalStops,
  barrierFree,
  beamRifleExperience,
  beamRifleRental,
  beamRifleTotals,
  disabilityDiscount,
  facility,
  familyExample,
  formatDate,
  formatYen,
  hourlyFees,
  infoUpdatedAt,
  openingHours,
  overflowWalk,
  parkFlowers,
  parkingSummary,
  parkLinks,
  parkManagement,
  rangePhotos,
  shootingRange,
  shootingRangeDirectionsUrl,
  ticketFlow,
  toInternationalPhone,
  visitInfo,
} from '@/lib/shooting-range';

import sitemap from '../sitemap';
import { RangeLayout } from './_components/range-layout';
import { RangeSiteFooter } from './_components/range-site-footer';
import { RangeSiteHeader } from './_components/range-site-header';
import { allDayItem, mockCalendar } from './_lib/calendar-fixture';
import { rangePages, type RangePageKey } from './_lib/pages';
import { accessMetadata as accessMetadataIn, AccessView } from './_views/access';
import { beamRifleMetadata as beamRifleMetadataIn, BeamRifleView } from './_views/beam-rifle';
import { competitionsMetadata as competitionsMetadataIn, CompetitionsView } from './_views/competitions';
import { guideMetadata as guideMetadataIn, GuideView } from './_views/guide';
import { newsMetadata as newsMetadataIn, NewsView } from './_views/news';
import { overviewMetadata as overviewMetadataIn, OverviewView } from './_views/overview';

vi.hoisted(() => {
  // 予定表の部品が読む環境変数（fetch はテストごとに差し替える）
  Object.assign(process.env, {
    NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'range@example.test',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'association@example.test',
  });
});
vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));

beforeEach(() => {
  mockCalendar({});
  return () => vi.unstubAllGlobals();
});

type JsonLdNode = Record<string, unknown>;

/** 外部サイトのうち、構造化データやリンクで指してよいもの */
const allowedExternalUrls: string[] = [airGunPermit.policeGuide.url, parkLinks.official, parkLinks.wikipedia];

function readJsonLd(container: HTMLElement): JsonLdNode[] {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => {
    const data = JSON.parse(script.textContent ?? '') as JsonLdNode;
    return (data['@graph'] as JsonLdNode[] | undefined) ?? [data];
  });
}

/** 日本語のページ（/shooting-range 以下。app/(ja)/shooting-range のルートと同じ組み合わせ） */
const OverviewPage = () => OverviewView({ locale: 'ja' });
const GuidePage = () => GuideView({ locale: 'ja' });
const BeamRiflePage = () => BeamRifleView({ locale: 'ja' });
const CompetitionsPage = () => CompetitionsView({ locale: 'ja' });
const AccessPage = () => AccessView({ locale: 'ja' });
const NewsPage = () => NewsView({ locale: 'ja' });
const overviewMetadata = overviewMetadataIn('ja');
const guideMetadata = guideMetadataIn('ja');
const beamRifleMetadata = beamRifleMetadataIn('ja');
const competitionsMetadata = competitionsMetadataIn('ja');
const accessMetadata = accessMetadataIn('ja');
const newsMetadata = newsMetadataIn('ja');

function ShootingRangeLayout({ children }: { children: React.ReactNode }) {
  return <RangeLayout locale="ja">{children}</RangeLayout>;
}

const pages = [
  {
    label: 'overview',
    Page: OverviewPage,
    metadata: overviewMetadata,
    path: '/shooting-range',
    heading: shootingRange.name,
    nav: '施設トップ',
  },
  {
    label: 'guide',
    Page: GuidePage,
    metadata: guideMetadata,
    path: '/shooting-range/guide',
    heading: '利用案内・料金',
    nav: '利用案内・料金',
  },
  {
    label: 'beam rifle',
    Page: BeamRiflePage,
    metadata: beamRifleMetadata,
    path: '/shooting-range/beam-rifle',
    heading: 'ビームライフル射撃体験',
    nav: 'ビームライフル体験',
  },
  {
    label: 'competitions',
    Page: CompetitionsPage,
    metadata: competitionsMetadata,
    path: '/shooting-range/competitions',
    heading: '大会・教室',
    nav: '大会・教室',
  },
  {
    label: 'access',
    Page: AccessPage,
    metadata: accessMetadata,
    path: '/shooting-range/access',
    heading: 'アクセス・駐車場',
    nav: 'アクセス・駐車場',
  },
  {
    label: 'news',
    Page: NewsPage,
    metadata: newsMetadata,
    path: '/shooting-range/news',
    heading: 'お知らせ',
    nav: 'お知らせ',
  },
] satisfies {
  label: string;
  Page: () => React.ReactNode | Promise<React.ReactNode>;
  metadata: Metadata;
  [key: string]: unknown;
}[];

describe.each(pages)('shooting range $label page', ({ Page, metadata, path, heading, nav }) => {
  it('has its own heading and marks itself in the section navigation', async () => {
    render(await Page());
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    const sectionNav = screen.getByRole('navigation', { name: '射撃場のページ' });
    expect(within(sectionNav).getByRole('link', { name: nav })).toHaveAttribute('aria-current', 'page');
    expect(within(sectionNav).getAllByRole('link')).toHaveLength(6);
  });

  it('makes the heading, after the page switcher and breadcrumb, the target of the skip link', async () => {
    render(await Page());
    const heading = screen.getByRole('heading', { level: 1 });
    // スキップリンク（components/skip-link.tsx）の移り先。移ったら次の Tab キーで本文へ進む（ページ切り替えを通り直さない）
    expect(document.querySelectorAll('#range-content')).toHaveLength(1);
    expect(heading).toHaveAttribute('id', 'range-content');
    expect(heading).toHaveAttribute('tabindex', '-1');
    const sectionNav = screen.getByRole('navigation', { name: '射撃場のページ' });
    const breadcrumb = screen.getByRole('navigation', { name: 'パンくずリスト' });
    for (const nav of [sectionNav, breadcrumb]) {
      expect(nav.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('puts the breadcrumb and the section navigation above the heading', async () => {
    render(await Page());
    const breadcrumb = screen.getByRole('navigation', { name: 'パンくずリスト' });
    const sectionNav = screen.getByRole('navigation', { name: '射撃場のページ' });
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(breadcrumb.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // ページ切り替えは見出しより前に置き、どのページでも同じ位置に出す
    expect(sectionNav.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(breadcrumb).getByText(path === '/shooting-range' ? '射撃場' : heading)).toHaveAttribute(
      'aria-current',
      'page',
    );
    // 上の協会のメニューと区別できるよう、サイトのトップを「協会トップ」と呼ぶ
    expect(within(breadcrumb).getByRole('link', { name: '協会トップ' })).toHaveAttribute('href', '/');
  });

  it('points canonical, Open Graph and Twitter metadata at this page', () => {
    expect(metadata.alternates?.canonical).toBe(path);
    expect(metadata.openGraph).toMatchObject({ url: path, siteName: siteConfig.name, locale: 'ja_JP' });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', description: metadata.description });
    expect(String((metadata.twitter as { title?: unknown }).title)).toContain(String(metadata.title));
  });

  it('lets search results and AI answers quote the page and show a large photo', () => {
    expect(metadata.robots).toMatchObject({ index: true, 'max-image-preview': 'large', 'max-snippet': -1 });
  });

  it('shares this page with its canonical URL and title at the end of the content', async () => {
    render(await Page());
    const share = screen.getByRole('region', { name: 'このページを共有する' });
    const x = new URL(
      within(share)
        .getByRole('link', { name: /^X で共有/ })
        .getAttribute('href') ?? '',
    );
    expect(x.searchParams.get('url')).toBe(`${siteConfig.baseUrl}${path}`);
    expect(x.searchParams.get('text')).toBe(String(metadata.title));
    expect(within(share).getByRole('button', { name: 'URL をコピー' })).toBeVisible();
    // 共有の節は本文の最後に置く（後ろに本文の節が続かない）
    const sections = screen.getAllByRole('region');
    expect(sections.at(-1)).toBe(share);
  });

  it('describes the range with structured data on the site domain only', async () => {
    const { container } = render(await Page());
    const nodes = readJsonLd(container);
    const serialized = JSON.stringify(nodes);
    for (const url of serialized.match(/https?:\/\/[^"]+/g) ?? []) {
      // 前方一致ではなく、オリジン（スキーム・ホスト・ポート）が一致するかで確かめる
      const { origin, pathname } = new URL(url);
      if (origin === 'https://www.google.com' && pathname.startsWith('/maps')) continue;
      if (origin === 'https://schema.org') continue;
      // 射撃場がある公園は、公園の公式サイトと Wikipedia で同定する
      if (allowedExternalUrls.includes(url)) continue;
      expect(origin).toBe(new URL(siteConfig.baseUrl).origin);
    }
    expect(nodes.filter((node) => node['@type'] === 'BreadcrumbList')).toHaveLength(1);
    expect(nodes.find((node) => node['@type'] === 'WebPage')).toMatchObject({
      url: `${siteConfig.baseUrl}${path}`,
      dateModified: infoUpdatedAt,
    });
    expect(nodes.find((node) => node['@type'] === 'SportsActivityLocation')).toMatchObject({
      name: shootingRange.name,
      telephone: toInternationalPhone(shootingRange.telephone),
    });
  });
});

describe('shooting range layout', () => {
  it('shows when the information was updated and whom to ask about the park', () => {
    render(
      <ShootingRangeLayout>
        <p>content</p>
      </ShootingRangeLayout>,
    );
    const contact = screen.getByRole('region', { name: '射撃場へのお問い合わせ' });
    expect(within(contact).getByText(formatDate(infoUpdatedAt))).toHaveAttribute('dateTime', infoUpdatedAt);
    expect(within(contact).getByRole('link', { name: parkManagement.office.telephone })).toHaveAttribute(
      'href',
      `tel:${parkManagement.office.telephone}`,
    );
    // 設置者・指定管理者の行（自治体の施設案内の定型）は各ページの末尾に置かず、利用案内のページの設備の表に書く
    expect(contact).not.toHaveTextContent('指定管理者');
  });

  it('gives search engines the date the range information last changed', () => {
    // ページ切り替えの6ページとお問い合わせの、日本語と英語
    const rangeEntries = sitemap().filter((entry) => entry.url.includes('/shooting-range'));
    expect(rangeEntries).toHaveLength(14);
    for (const entry of rangeEntries) expect(entry.lastModified).toEqual(new Date(infoUpdatedAt));
  });

  it('stays inside the root main landmark and offers the range contact details', () => {
    const { container } = render(
      <ShootingRangeLayout>
        <p>content</p>
      </ShootingRangeLayout>,
    );
    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelector('#main-content')).toBeNull();
    const contact = screen.getByRole('region', { name: '射撃場へのお問い合わせ' });
    expect(within(contact).getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
  });

  it('keeps a call button and directions at hand on phones, after the page content', () => {
    const { container } = render(
      <ShootingRangeLayout>
        <p>content</p>
      </ShootingRangeLayout>,
    );
    const actions = screen.getByRole('navigation', { name: '射撃場への連絡・経路' });
    expect(within(actions).getByRole('link', { name: '電話する' })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
    expect(within(actions).getByRole('link', { name: /経路を調べる/ })).toHaveAttribute(
      'href',
      shootingRangeDirectionsUrl,
    );
    // 末尾に置くので、sticky でもサイトのフッターや本文の末尾を覆わない
    expect(container.firstElementChild?.lastElementChild).toBe(actions);
  });
});

describe('shooting range overview page', () => {
  it("puts today's general practice and beam rifle, and the four main entrances, right under the name", async () => {
    render(await OverviewPage());
    const h1 = screen.getByRole('heading', { level: 1 });
    const today = screen.getByRole('region', { name: '本日の利用案内' });
    const entrances = screen.getByRole('navigation', { name: '目的から探す' });
    const photo = screen.getByRole('img', { name: shootingRange.heroImage.alt });
    expect(today).toHaveTextContent('本日の一般練習');
    expect(today).toHaveTextContent('本日のビーム体験');
    // 読み上げの順は 施設名 → 本日の利用案内（一行の帯） → 写真 → 入口。写真は見た目の順だけを先頭にする
    for (const [before, after] of [
      [h1, today],
      [today, photo],
      [today, entrances],
    ] as const) {
      expect(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(
      within(entrances)
        .getAllByRole('link')
        .map((link) => [link.firstChild?.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['初めて体験する', '/shooting-range/beam-rifle'],
      ['一般練習で利用する', '/shooting-range/guide'],
      ['大会に参加する', '/shooting-range/competitions'],
      ['アクセス・駐車場', '/shooting-range/access'],
    ]);
  });

  it('introduces the range without a section for each kind of visitor, linking the beam rifle experience', async () => {
    render(await OverviewPage());
    expect(screen.queryByRole('region', { name: '目的別のご案内' })).toBeNull();
    expect(screen.getByRole('link', { name: 'ビームライフルで射撃を体験' })).toHaveAttribute(
      'href',
      '/shooting-range/beam-rifle',
    );
  });

  it('sums up the beam rifle experience and links to its page', async () => {
    render(await OverviewPage());
    const experience = screen.getByRole('region', { name: 'ビームライフル射撃体験' });
    expect(experience).toHaveTextContent(openingHours.beamRifle.eligibility);
    // 市外から訪れる人が払う料金を先に出し、市内の料金を添える
    const fee = within(experience).getByText('料金').nextElementSibling!;
    expect(fee.textContent).toMatch(
      new RegExp(
        `^大人 ${formatYen(familyExample.adult.nonResident)}・小中学生 ${formatYen(familyExample.child.nonResident)}.*市内.*大人 ${formatYen(familyExample.adult.resident)}・小中学生 ${formatYen(familyExample.child.resident)}`,
      ),
    );
    expect(within(experience).getByRole('link', { name: '体験の流れと料金' })).toHaveAttribute(
      'href',
      '/shooting-range/beam-rifle',
    );
  });

  it('shows the latest notices on the overview', async () => {
    render(await OverviewPage());
    expect(screen.getByRole('region', { name: 'お知らせ' })).toHaveAttribute('id', 'news');
  });

  it('offers the month calendar on the same page for other days', async () => {
    render(await OverviewPage());
    const days = screen.getByRole('region', { name: '利用カレンダー' });
    expect(days).toHaveAttribute('id', 'days');
    expect(
      within(screen.getByRole('region', { name: '本日の利用案内' })).getByRole('link', {
        name: '月の予定を見る',
      }),
    ).toHaveAttribute('href', '#days');
  });

  it('introduces the range in a few sentences and leaves the equipment tables to the guide', async () => {
    render(await OverviewPage());
    // 項目名と答えの長い表（自治体の施設案内の組み方）は施設トップに置かず、利用案内のページの「施設・設備」に置く
    const about = screen.getByRole('region', { name: '射場について' });
    expect(about).toHaveTextContent(
      `${facility.lanes}・射撃距離${facility.distance}の、日本ライフル射撃協会の公認射撃場です`,
    );
    expect(about).toHaveTextContent('ビームピストル用の射座も1つあります（銃の貸し出しはありません）');
    expect(about).toHaveTextContent(visitInfo.wheelchair);
    expect(about).toHaveTextContent('1999年');
    expect(within(about).getByRole('link', { name: '設備・駐車場の詳細' })).toHaveAttribute(
      'href',
      '/shooting-range/guide#facility',
    );
    expect(screen.queryByRole('table', { name: '射場の設備' })).toBeNull();
  });

  it('shows the non-resident facility fee first, with the resident fee beside it', async () => {
    render(await OverviewPage());
    const facts = screen.getByRole('region', { name: '開場時間・料金' });
    const fee = within(facts).getByText('施設利用料（1時間）').nextElementSibling!;
    const [adult, , child] = hourlyFees;
    expect(fee.textContent).toMatch(
      new RegExp(
        `^大人 ${formatYen(adult.nonResident)}（市内 ${formatYen(adult.resident)}）小中学生は${formatYen(child.nonResident)}（市内は${formatYen(child.resident)}）`,
      ),
    );
  });

  it('links the quick facts to the schedule, fee table, directions and the range phone', async () => {
    render(await OverviewPage());
    const facts = screen.getByRole('region', { name: '開場時間・料金' });
    expect(within(facts).getByRole('link', { name: '予定を見る' })).toHaveAttribute('href', '#days');
    expect(within(facts).getByRole('link', { name: '料金表' })).toHaveAttribute('href', '/shooting-range/guide#fees');
    expect(within(facts).getByRole('link', { name: '行き方' })).toHaveAttribute('href', '/shooting-range/access');
    expect(within(facts).getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
  });

  it('shows the park around the range with its flower fields, after the range information', async () => {
    render(await OverviewPage());
    const park = screen.getByRole('region', { name: '射撃場のある公園' });
    // 施設の案内（大会・教室）を読み終えた後に置く
    const events = screen.getByRole('region', { name: '大会・教室' });
    expect(events.compareDocumentPosition(park) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // 写真はプレースホルダー（無地の灰色）のあいだ、飾りとして読み上げず、説明も出典も出さない（README の「仮置きの写真」）
    // （next/image はこのテストでは role="img" と aria-label の要素に置き換えてある）
    const images = [...park.querySelectorAll('[role="img"]')];
    expect(images.length).toBeGreaterThanOrEqual(4);
    for (const image of images) expect(image).toHaveAttribute('aria-label', '');
    expect(park.querySelector('figcaption')).toBeNull();
    expect(screen.queryByText('写真の出典')).toBeNull();
    expect(screen.queryByText(/Wikimedia Commons|公式サイト/)).toBeNull();
  });

  it('shows the placeholder photos without alt text, captions or credits until the real photos replace them', async () => {
    // 灰色の面に、仮に選んでいた別の写真の説明・出典を付けない
    for (const [key, photo] of Object.entries(provisionalPhotos)) {
      if (key === 'rangeFront') continue;
      expect(photo.alt).toBe('');
      expect('caption' in photo).toBe(false);
      expect('credit' in photo).toBe(false);
    }
    for (const Page of [OverviewPage, BeamRiflePage, CompetitionsPage, AccessPage, NewsPage, GuidePage]) {
      const { unmount } = render(await Page());
      expect(screen.queryByText(/^イメージ：/)).toBeNull();
      expect(screen.queryByText('写真の出典')).toBeNull();
      unmount();
    }
  });

  it("lists the park's seasonal flowers by season and sends visitors to the park for the current bloom", async () => {
    render(await OverviewPage());
    const park = screen.getByRole('region', { name: '射撃場のある公園' });
    const flowers = within(park).getByRole('list', { name: '花畑の季節の花' });
    // 季節は帯の色だけでなく文字でも示す（読み上げでも、色の見分けにくい人にも伝わる）
    expect(
      within(flowers)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(parkFlowers.map((flower) => `${flower.name}${flower.season}が見ごろ。${flower.place}`));
    expect(park).toHaveTextContent('見ごろは年によって変わります');
    expect(park).toHaveTextContent('公園の中から射撃場へは入れません');
    for (const [name, href] of [
      ['公園のお花情報', parkLinks.flowers],
      ['公園だより（最新の開花）', parkLinks.blog],
      ['公園のお知らせ（開園の状況）', parkLinks.news],
    ] as const) {
      // 読み上げの名前は「公園のお花情報（くりはま花の国のホームページ・新しいタブで開きます）」。先頭の文字で探す
      // （リンク名から正規表現を作ると、CodeQL が組になった URL まで正規表現に入ると見なして警告した）
      const link = within(park).getByRole('link', { name: (accessibleName) => accessibleName.startsWith(name) });
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('target', '_blank');
    }
  });

  it('introduces the range as part of a park known for its poppies and cosmos', async () => {
    render(await OverviewPage());
    expect(
      screen.getByText(/春のポピー・秋のコスモスで知られる横須賀市の公園「くりはま花の国」の中にある/),
    ).toBeVisible();
  });
});

describe('upcoming closures without the calendar in the browser', () => {
  /**
   * 予定表を読めないとき（API の障害・JavaScript が動かないとき）でも、直近の臨時休場・利用制限が分かる。
   * サーバーで同じ予定表から作った一覧が、施設トップとお知らせのページの HTML に入っている（lib/range-notice-snapshot.ts）。
   */
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-05T10:00:00+09:00'));
    return () => vi.useRealTimers();
  });

  it.each([
    ['news', () => NewsPage()],
    ['overview', () => OverviewPage()],
  ])('puts them in the HTML of the %s page with the time the calendar was read', async (_, Page) => {
    mockCalendar({
      main: [allDayItem('臨時休場（設備点検）', '2026-12-16')],
      annual: [allDayItem('月例会', '2026-12-26', '2026-12-26', '一般練習：終日不可<br>ビーム体験：終日不可')],
    });
    // React が文字の間に入れる区切りの注釈（<!-- -->）は除いて比べる
    const html = renderToString(await Page()).replaceAll('<!-- -->', '');
    expect(html).toContain('臨時休場（設備点検）');
    expect(html).toContain('月例会');
    expect(html).toContain('一般練習・ビーム体験とも終日利用不可');
    expect(html).toContain('12月5日 10:00時点の予定表による一覧です。');
    expect(html).not.toContain('予定表からお知らせを読み込んでいます');
  });

  it('tells where to look for them when the today strip, the panel or the calendar cannot run', async () => {
    mockCalendar({});
    for (const Page of [OverviewPage, GuidePage, BeamRiflePage]) {
      const html = renderToString(await Page());
      // JavaScript が無効のときの案内（noscript）に、お知らせのページへのリンクがある
      expect(html).toMatch(/<noscript>[^]*?href="\/shooting-range\/news"[^]*?<\/noscript>/);
    }
  });
});

describe('shooting range guide page', () => {
  it('lists the equipment, parking, history and who runs the park in the facility tables', () => {
    render(<GuidePage />);
    const section = screen.getByRole('region', { name: '施設・設備' });
    expect(section).toHaveAttribute('id', 'facility');
    // 射場の設備と、駐車場・沿革などの2つの表に分けて左右に並べる
    const equipment = within(section).getByRole('table', { name: '射場の設備' });
    const background = within(section).getByRole('table', { name: '駐車場・沿革など' });
    expect(within(equipment).getByRole('row', { name: /ビームピストル/ })).toHaveTextContent('貸し出しはありません');
    expect(within(equipment).getByRole('row', { name: /空調/ })).toHaveTextContent(facility.airConditioning);
    expect(within(equipment).getByRole('row', { name: /ペレット・標的紙/ })).toHaveTextContent('頒布');
    expect(within(equipment).getByRole('row', { name: /使用可能な銃/ })).toHaveTextContent('トイガン');
    expect(within(background).getByRole('row', { name: /バリアフリー/ })).toHaveTextContent(visitInfo.wheelchair);
    expect(within(background).getByRole('row', { name: /沿革/ })).toHaveTextContent('1999年');
    const management = within(background).getByRole('row', { name: /設置・管理/ });
    expect(management).toHaveTextContent(`${parkManagement.owner}が設置公園の指定管理者：${parkManagement.manager}`);
    // 指定管理者が載せているエアライフル場の案内（公園の「スポーツ施設」のページ）を新しいタブで開く
    const parkGuide = within(management).getByRole('link', {
      name: '公園の施設案内（エアライフル場）（くりはま花の国のホームページ・新しいタブで開きます）',
    });
    expect(parkGuide).toHaveAttribute('href', parkLinks.sports);
    expect(parkGuide).toHaveAttribute('target', '_blank');
    expect(parkGuide).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows the same questions and answers that the FAQ structured data declares', () => {
    const { container } = render(<GuidePage />);
    const faq = readJsonLd(container).find((node) => node['@type'] === 'FAQPage');
    const questions = faq?.mainEntity as { name: string; acceptedAnswer: { text: string } }[];
    expect(questions.length).toBeGreaterThan(0);
    const faqSection = screen.getByRole('region', { name: 'よくある質問' });
    for (const question of questions) {
      expect(within(faqSection).getByText(question.name)).toBeInTheDocument();
      expect(within(faqSection).getByText(question.acceptedAnswer.text)).toBeInTheDocument();
    }
  });

  it('tells who may shoot air rifles in general practice, the same as the beam rifle page', () => {
    render(<GuidePage />);
    const faqSection = screen.getByRole('region', { name: 'よくある質問' });
    // 一般練習を使える人の条件（体験のページの「エアライフル・エアピストル」と同じ内容）
    expect(within(faqSection).getByText('エアライフル・エアピストルを撃つのに資格は要りますか？')).toBeInTheDocument();
    expect(faqSection).toHaveTextContent(airGunPermit.requirement);
  });

  it('keeps the fee table, offers and FAQ answer in agreement', () => {
    const { container } = render(<GuidePage />);
    const table = screen.getByRole('table', { name: /1時間あたりの施設利用料金/ });
    const offers = (readJsonLd(container).find((node) => node['@type'] === 'Service')?.offers ?? []) as {
      name: string;
      price: string;
      priceSpecification?: { unitCode: string; price: string };
    }[];
    const feeAnswer = readJsonLd(container).find((node) => node['@type'] === 'FAQPage')?.mainEntity as {
      name: string;
      acceptedAnswer: { text: string };
    }[];
    const answer = feeAnswer.find((item) => item.name === '利用料金はいくらですか？')!.acceptedAnswer.text;

    for (const fee of hourlyFees) {
      const row = within(table).getByRole('row', { name: new RegExp(`^${fee.category}`) });
      expect(
        within(row)
          .getAllByRole('cell')
          .map((cell) => cell.textContent),
      ).toEqual([formatYen(fee.resident), formatYen(fee.nonResident)]);
      expect(offers).toContainEqual(
        expect.objectContaining({
          name: `${fee.category}（1時間・市内）`,
          price: String(fee.resident),
          priceSpecification: expect.objectContaining({ unitCode: 'HUR', price: String(fee.resident) }),
        }),
      );
      expect(answer).toContain(`${fee.category}は市内`);
    }
    expect(answer).toContain(formatYen(beamRifleRental.general));
    expect(within(table).getByText(new RegExp(formatYen(beamRifleRental.student)))).toBeInTheDocument();
  });

  it('states the group hours, the busy evening and the disability discount', () => {
    render(<GuidePage />);
    const hours = screen.getByRole('region', { name: '開場時間・休場日' });
    const group = within(hours).getByRole('row', { name: /団体利用/ });
    expect(group).toHaveTextContent('8:30〜17:00');
    expect(within(group).getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
    expect(within(hours).getByRole('row', { name: /休場日/ })).toHaveTextContent('祝日明けの最初の平日');
    expect(within(hours).getByText(/火曜日/)).toBeVisible();
    const fees = screen.getByRole('region', { name: '利用料金' });
    expect(within(fees).getByText(new RegExp(disabilityDiscount))).toBeVisible();
  });

  it('answers what visitors ask before coming: payment, children, dress, wheelchairs and closures', () => {
    render(<GuidePage />);
    const beforeVisit = screen.getByRole('region', { name: 'ご来場の前に' });
    const items = within(beforeVisit).getAllByRole('listitem');
    const item = (label: string) => items.find((element) => element.textContent?.startsWith(`${label}：`));
    for (const label of [
      '予約',
      'お支払い',
      'お子さまの体験',
      '見学',
      '服装・靴',
      '飲食',
      '車椅子',
      '冷暖房',
      'ペレット・標的紙',
      '臨時休場',
    ]) {
      expect(item(label), label).toBeDefined();
    }
    expect(item('お支払い')).toHaveTextContent('現金のみ');
    expect(item('車椅子')).toHaveTextContent(
      `${facility.parking.name}の手前側に障害者用の区画（1台）があり、車椅子で使えるトイレもあります。駐車場から射座まで段差はありません（坂はあります）`,
    );
    expect(within(beforeVisit).getByRole('link', { name: /くりはま花の国のホームページ/ })).toHaveAttribute(
      'href',
      parkLinks.official,
    );
  });

  it('shows the beam rifle and group hours as rows of the hours table, not as sections for each visitor', () => {
    const { container } = render(<GuidePage />);
    const ids = [...container.querySelectorAll('section[id]')].map((section) => section.id);
    for (const id of ['beam-rifle', 'licensed', 'group']) expect(ids).not.toContain(id);
    const hours = screen.getByRole('region', { name: '開場時間・休場日' });
    expect(
      within(within(hours).getByRole('row', { name: /ビームライフル体験/ })).getByRole('link', {
        name: 'ビームライフル射撃体験',
      }),
    ).toHaveAttribute('href', '/shooting-range/beam-rifle');
  });

  it('groups the questions by topic and leaves beam rifle questions to the experience page', () => {
    render(<GuidePage />);
    const faq = screen.getByRole('region', { name: 'よくある質問' });
    expect(
      within(faq)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['開場時間・休場日', '料金・お支払い', 'ご利用について', '場所・駐車場']);
    expect(within(faq).getByText('休場日はいつですか？').closest('details')).toHaveTextContent('祝日明けの最初の平日');
    expect(within(faq).queryByText('銃を持っていなくても射撃体験はできますか？')).toBeNull();
    expect(within(faq).getByRole('link', { name: 'ビームライフル射撃体験のよくある質問' })).toHaveAttribute(
      'href',
      '/shooting-range/beam-rifle#faq',
    );
  });

  it('marks 9:00 to 15:00 as the reception time for beginners trying the beam rifle', () => {
    render(<GuidePage />);
    const hours = screen.getByRole('region', { name: '開場時間・休場日' });
    expect(within(hours).getByRole('row', { name: /ビームライフル体験/ })).toHaveTextContent('初心者');
  });

  it('puts the fee table before the calendar, which loads later and is tall', () => {
    const { container } = render(<GuidePage />);
    const ids = [...container.querySelectorAll('section[id]')].map((section) => section.id);
    expect(ids.indexOf('fees')).toBeLessThan(ids.indexOf('schedule'));
  });

  it('links every table of contents entry to a section on the page', () => {
    const { container } = render(<GuidePage />);
    const toc = screen.getByRole('navigation', { name: 'このページの内容' });
    for (const link of within(toc).getAllByRole('link')) {
      const id = link.getAttribute('href')!.slice(1);
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    }
  });
});

describe('shooting range beam rifle page', () => {
  it('states the non-resident total first in the overview and the description, with the resident total beside it', () => {
    render(<BeamRiflePage />);
    const overview = screen.getByRole('list', { name: 'ビームライフル体験の概要' });
    const fee = within(overview).getByText(/^料金/).nextElementSibling!;
    const { adult, child } = familyExample;
    expect(fee.textContent).toMatch(
      new RegExp(
        `^大人 ${formatYen(adult.nonResident)}・小中学生 ${formatYen(child.nonResident)}.*市内.*大人 ${formatYen(adult.resident)}・小中学生 ${formatYen(child.resident)}`,
      ),
    );
    expect(beamRifleMetadata.description).toContain(
      `大人${formatYen(adult.nonResident)}・小中学生${formatYen(child.nonResident)}（横須賀市内の方は大人${formatYen(adult.resident)}・小中学生${formatYen(child.resident)}）`,
    );
    expect(guideMetadata.description).toContain(
      `大人1時間${formatYen(hourlyFees[0].nonResident)}（横須賀市内の方は${formatYen(hourlyFees[0].resident)}）`,
    );
  });

  it('lists the total to bring for each fee category, since the ticket machine takes cash only', () => {
    const { container } = render(<BeamRiflePage />);
    const fees = screen.getByRole('region', { name: '料金' });
    const table = within(fees).getByRole('table', { name: /ビームライフル体験1時間の合計/ });
    for (const fee of hourlyFees) {
      const rental = beamRifleRental[fee.rental];
      const row = within(table).getByRole('row', { name: new RegExp(`^${fee.category}`) });
      expect(
        within(row)
          .getAllByRole('cell')
          .map((cell) => cell.textContent),
      ).toEqual([formatYen(fee.resident + rental), formatYen(fee.nonResident + rental)]);
    }
    expect(fees).toHaveTextContent('現金のみ');
    const service = readJsonLd(container).find((node) => node['@type'] === 'Service');
    expect(service?.offers).toContainEqual(
      expect.objectContaining({
        name: '大人（市内・1時間・レンタル料込み）',
        price: String(beamRifleTotals[0]!.resident),
      }),
    );
  });

  it('shows what a parent and a primary school child pay together, resident and non-resident', () => {
    render(<BeamRiflePage />);
    const fees = screen.getByRole('region', { name: '料金' });
    const example = within(fees).getByRole('table', { name: /大人1人と小学生1人/ });
    const rows = within(example)
      .getAllByRole('row')
      .slice(1)
      .map((row) => row.textContent);
    expect(rows).toEqual([
      `2人とも市内料金${formatYen(familyExample.resident)}大人 ${formatYen(familyExample.adult.resident)}＋小学生 ${formatYen(familyExample.child.resident)}`,
      `2人とも市外料金${formatYen(familyExample.nonResident)}大人 ${formatYen(familyExample.adult.nonResident)}＋小学生 ${formatYen(familyExample.child.nonResident)}`,
    ]);
    // 2026年4月改定の料金では、市内 1,700円・市外 2,400円
    expect([familyExample.resident, familyExample.nonResident]).toEqual([1700, 2400]);
  });

  it('compares the experience, the class and the kids competition by grade, application and dates', () => {
    render(<BeamRiflePage />);
    const programs = screen.getByRole('region', { name: '体験・教室・キッズ大会の違い' });
    const table = within(programs).getByRole('table');
    const target = (name: RegExp) => within(within(table).getByRole('row', { name })).getAllByRole('cell')[0];
    expect(target(/ビームライフル体験/)).toHaveTextContent(openingHours.beamRifle.eligibility);
    expect(target(/ライフル射撃教室/)).toHaveTextContent('小学4年生〜中学3年生');
    expect(target(/キッズ大会/)).toHaveTextContent('中学2年生まで');
    expect(programs).toHaveTextContent('小学4年生のお子さまは');
  });

  it('lets visitors check a date for the beam rifle on the experience page itself', () => {
    render(<BeamRiflePage />);
    const dates = screen.getByRole('region', { name: '体験できる日' });
    expect(within(dates).getByRole('region', { name: '本日の利用案内' })).toHaveTextContent('本日のビーム体験');
    const toc = screen.getByRole('navigation', { name: 'このページの内容' });
    expect(within(toc).getByRole('link', { name: '体験できる日' })).toHaveAttribute('href', '#dates');
  });

  it('describes what happens during the hour: seated shooting, scores on screen and a record to take home', () => {
    render(<BeamRiflePage />);
    const what = screen.getByRole('region', { name: '体験の内容' });
    for (const point of Object.values(beamRifleExperience)) expect(what).toHaveTextContent(point);
    const steps = screen.getByRole('region', { name: '当日の流れ' });
    expect(within(steps).getAllByRole('heading', { level: 3 })).toHaveLength(5);
  });

  it('shows the same questions and answers that the FAQ structured data declares', () => {
    const { container } = render(<BeamRiflePage />);
    const faq = readJsonLd(container).find((node) => node['@type'] === 'FAQPage');
    const questions = faq?.mainEntity as { name: string; acceptedAnswer: { text: string } }[];
    const faqSection = screen.getByRole('region', { name: 'よくある質問' });
    for (const question of questions) {
      expect(within(faqSection).getByText(question.name)).toBeInTheDocument();
      expect(within(faqSection).getByText(question.acceptedAnswer.text)).toBeInTheDocument();
    }
  });

  it('points to the class, the monthly match and the police procedure for air rifles', () => {
    render(<BeamRiflePage />);
    const next = screen.getByRole('region', { name: '関連情報' });
    expect(within(next).getByRole('link', { name: /ライフル射撃教室/ })).toHaveAttribute(
      'href',
      '/competitions/rifle-shooting-class',
    );
    expect(within(next).getByRole('link', { name: /神奈川県警察/ })).toHaveAttribute(
      'href',
      airGunPermit.policeGuide.url,
    );
  });

  it('links every table of contents entry to a section on the page', () => {
    const { container } = render(<BeamRiflePage />);
    const toc = screen.getByRole('navigation', { name: 'このページの内容' });
    for (const link of within(toc).getAllByRole('link')) {
      const id = link.getAttribute('href')!.slice(1);
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    }
  });
});

describe('shooting range access page', () => {
  it('offers directions and a phone call from the location section', () => {
    render(<AccessPage />);
    const location = screen.getByRole('region', { name: '所在地' });
    // 緯度経度だけを渡すと、近くの別の事業所が目的地になるため、名前と place_id で指す
    const directions = new URL(
      within(location)
        .getByRole('link', { name: /経路を調べる/ })
        .getAttribute('href')!,
    );
    expect(`${directions.origin}${directions.pathname}`).toBe('https://www.google.com/maps/dir/');
    expect(directions.searchParams.get('destination')).toBe(shootingRange.name);
    expect(directions.searchParams.get('destination_place_id')).toBe(shootingRange.googlePlaceId);
    const map = new URL(
      within(location)
        .getByRole('link', { name: /大きな地図/ })
        .getAttribute('href')!,
    );
    expect(map.searchParams.get('query')).toBe(shootingRange.name);
    expect(map.searchParams.get('query_place_id')).toBe(shootingRange.googlePlaceId);
    expect(within(location).getByRole('link', { name: /電話する/ })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
    expect(screen.getAllByRole('list', { name: /からの道順/ })).toHaveLength(2);
  });

  it('embeds the map only from 640px, leaving phones to the map app buttons above it', () => {
    render(<AccessPage />);
    const map = within(screen.getByRole('region', { name: '所在地' })).getByTitle(`${shootingRange.name}の地図`);
    // 狭い画面では Google マップの埋め込みのボタンが小さすぎる（axe の target-size）ので出さない
    expect(map).toHaveClass('hidden', 'sm:block');
    expect(map).toHaveAttribute('loading', 'lazy');
  });

  it('places the directions button before the map so it is reachable without scrolling past it', () => {
    render(<AccessPage />);
    const location = screen.getByRole('region', { name: '所在地' });
    const directions = within(location).getByRole('link', { name: /経路を調べる/ });
    const map = within(location).getByTitle(`${shootingRange.name}の地図`);
    expect(directions.compareDocumentPosition(map) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('names the dedicated car park and where to go when it is full', () => {
    render(<AccessPage />);
    const byCar = screen.getByRole('region', { name: 'お車でお越しの場合' });
    expect(within(byCar).getByRole('row', { name: new RegExp(facility.parking.name) })).toHaveTextContent(
      '普通車7台＋障害者用1台・無料',
    );
    expect(within(byCar).getByRole('row', { name: /満車のとき/ })).toHaveTextContent(facility.parking.overflow);
  });

  it('links to the bus timetable search', () => {
    render(<AccessPage />);
    const byTrain = screen.getByRole('region', { name: '電車・バスでお越しの場合' });
    expect(within(byTrain).getByRole('link', { name: /時刻・運賃検索/ })).toHaveAttribute(
      'href',
      accessSummary.busTimetableUrl,
    );
  });

  it('walks from the dedicated car park to the reception in the order visitors move', () => {
    render(<AccessPage />);
    const arrival = screen.getByRole('region', { name: '駐車場から受付まで' });
    // 以前の「公園内の場所」へのリンク（#in-park）を保つ
    expect(arrival).toHaveAttribute('id', 'in-park');
    const titles = (name: string) =>
      within(within(arrival).getByRole('list', { name }))
        .getAllByRole('listitem')
        .map((item) => item.querySelector('p')?.textContent);
    expect(titles('専用駐車場から受付までの順路')).toEqual([
      `① ${facility.parking.name}`,
      '② 事務所の券売機で利用券を買う',
      'アーチェリー場を抜ける',
      '③ 射撃場の受付',
    ]);
    // 満車のときは第2駐車場から歩き、曲がり角を経て専用駐車場（①）に出る。そこから先は同じ
    expect(titles('第2駐車場から専用駐車場までの道順')).toEqual([
      `Ⓐ ${facility.parking.overflowName}（有料）`,
      'Ⓑ 曲がり角を左へ',
      `① ${facility.parking.name}`,
    ]);
    expect(within(arrival).getByRole('region', { name: '満車のとき（第2駐車場から歩く）' })).toHaveTextContent(
      `${overflowWalk.route}。${overflowWalk.distance}・徒歩${overflowWalk.minutes}（${overflowWalk.source}）`,
    );
    expect(arrival).toHaveTextContent(/アーチェリー場を抜けた先/);
    // 第2駐車場の料金・運用は書き写さず、公園の最新の案内へつなぐ
    expect(within(arrival).getByRole('link', { name: /公園の交通アクセス/ })).toHaveAttribute('href', parkLinks.access);
    expect(within(arrival).getByRole('link', { name: /公園のお知らせ/ })).toHaveAttribute('href', parkLinks.news);
    expect(arrival).not.toHaveTextContent(/[0-9,]+円/);
    expect(within(arrival).getByRole('link', { name: 'ご利用の流れ' })).toHaveAttribute(
      'href',
      '/shooting-range/guide#flow',
    );
    const sections = [...document.querySelectorAll('section[id]')].map((section) => section.id);
    expect(sections.indexOf('in-park')).toBeLessThan(sections.indexOf('by-car'));
  });

  it('tells first to buy a ticket at the office and hand it in at the reception, which does not sell tickets', () => {
    render(<AccessPage />);
    const arrival = screen.getByRole('region', { name: '駐車場から受付まで' });
    const lead = arrival.querySelector('p')!;
    expect(lead).toHaveTextContent('利用券は②事務所の券売機で先に買い、③射撃場の受付で渡します。');
    expect(lead).toHaveTextContent(ticketFlow.notAtReception);
    expect(arrival).toHaveTextContent(arrivalOrder.join(' → '));
    // 公園の中からは直接入れない（公園の交通アクセス）
    expect(arrival).toHaveTextContent(accessSummary.inParkNote);
  });

  it('draws the route on an existing map with the same marks as the text, and names the map sources', () => {
    render(<AccessPage />);
    const arrival = screen.getByRole('region', { name: '駐車場から受付まで' });
    const map = within(arrival).getByRole('img', { name: /^駐車場から射撃場の受付までの地図/ });
    // 地図が読めなくても、代替テキストで同じ順が分かる
    expect(map).toHaveAccessibleName(/Ⓐ第2駐車場.*Ⓑ曲がり角.*①射撃場専用駐車場.*②事務所の券売機.*③射撃場の受付/);
    const figure = map.closest('figure')!;
    // 図の上の地点の名前・図の下の印の一覧・本文の道順で、同じ印と同じ名前を使う
    const legend = within(figure).getByRole('list', { name: '図の印' });
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      '① 射撃場専用駐車場',
      '② 事務所の券売機（利用券を買う）',
      '③ 射撃場の受付（利用券を渡す）',
      'Ⓐ 第2駐車場（満車のとき）',
      'Ⓑ 曲がり角（満車のとき）',
    ]);
    const mapTexts = [...figure.querySelectorAll('svg text')].map((text) => text.textContent);
    for (const stop of Object.values(arrivalStops)) {
      expect(mapTexts.some((text) => text?.startsWith(stop.name))).toBe(true);
      expect(arrival).toHaveTextContent(`${stop.mark} ${stop.name}`);
    }
    // 道順と案内図の印は、図の丸の文字（1〜3・A・B）と同じ順
    expect([...figure.querySelectorAll('svg g[data-route-stop] text')].map((text) => text.textContent)).toEqual([
      '1',
      '2',
      '3',
      'A',
      'B',
    ]);
    expect(within(figure).getByRole('link', { name: /国土地理院ウェブサイト（地理院タイル）/ })).toHaveAttribute(
      'href',
      'https://maps.gsi.go.jp/development/ichiran.html',
    );
    expect(figure).toHaveTextContent('経路・番号・名称を追記して掲載');
    expect(within(figure).getByRole('link', { name: /OpenStreetMap contributors/ })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/copyright',
    );
    // 図の上の文字は本文と代替テキストで読めるので、重ねた SVG は読み上げない
    expect(figure.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('puts no empty photo frames or notes for the photographer on the page while photos are missing', () => {
    const { container } = render(<AccessPage />);
    expect(container).not.toHaveTextContent('写真を準備しています');
    // 写真がまだない地点には figure を置かない（案内図と、電車・バスの仮置きの写真2枚だけ）
    expect(screen.getAllByRole('figure')).toHaveLength(3);
    expect(Object.values(rangePhotos).some((photo) => photo.src)).toBe(false);
    const byTrain = screen.getByRole('region', { name: '電車・バスでお越しの場合' });
    expect(within(byTrain).getAllByRole('figure')).toHaveLength(2);
  });

  it('states the confirmed barrier-free route and facilities with their sources', () => {
    render(<AccessPage />);
    const section = screen.getByRole('region', { name: 'バリアフリー' });
    const confirmed = within(section).getByRole('table', { name: '確認できた経路・設備' });
    expect(confirmed).toHaveTextContent(visitInfo.wheelchair);
    expect(confirmed).toHaveTextContent(`${facility.parking.name}の手前側に、障害者用の区画が1台あります`);
    // 第2駐車場からは公園の外の道を歩く（歩道があり車椅子で通れる。Google マップでは、ほぼ平坦）。公園の中の連絡通路は通らない
    expect(within(confirmed).getByRole('row', { name: /^第2駐車場から/ })).toHaveTextContent(barrierFree.overflowRoute);
    expect(confirmed).toHaveTextContent(disabilityDiscount);
    // 公園のお知らせにある連絡通路の階段・斜面は、出典へのリンクを添える
    const parkPath = within(confirmed).getByRole('row', { name: /^公園の中から/ });
    expect(parkPath).toHaveTextContent(barrierFree.parkPath);
    expect(within(parkPath).getByRole('link', { name: /公園のお知らせ/ })).toHaveAttribute(
      'href',
      parkLinks.partialOpeningNotice,
    );
    const parking = within(confirmed).getByRole('row', { name: /^駐車場/ });
    expect(within(parking).getByRole('link', { name: /公園のお知らせ/ })).toHaveAttribute(
      'href',
      parkLinks.parkingNotice,
    );
    // 運営者に確かめた段差と坂・券売機・通路と出入口の幅・トイレ・介助の方の料金（2026-12-06）
    for (const [label, fact] of [
      ['段差・坂', barrierFree.route],
      ['券売機', barrierFree.ticketMachine],
      ['通路・出入口', barrierFree.passages],
      ['トイレ', barrierFree.toilet],
      ['介助の方', barrierFree.carer],
    ]) {
      expect(within(confirmed).getByRole('row', { name: new RegExp(`^${label}`) })).toHaveTextContent(fact!);
    }
    expect(within(confirmed).getByRole('row', { name: /^段差・坂/ })).toHaveTextContent('段差はありません');
    // 確かめていない項目はもうないので、「現地での確認が必要な項目」は出さず、問い合わせ先だけ案内する
    expect(within(section).queryByRole('heading', { name: /現地での確認が必要な項目/ })).not.toBeInTheDocument();
    expect(section).not.toHaveTextContent('確認中');
    expect(section).toHaveTextContent('ほかにご不明な点は、来場前に射撃場');
    expect(within(section).getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
  });
});

describe('dedicated car park spaces', () => {
  /**
   * 運営者の「駐車場は7台」は普通車の台数で、障害者用の区画1台はその7台とは別（2026-12-06 に運営者に確認）。
   * 「7台」だけ・合計の「8台」だけの表示を混ぜず、どのページも同じ内訳で書く
   */
  const summary = '普通車7台＋障害者用1台・無料';
  const otherCount = /(?<!普通車)7台|(?<![\d＋])[68]台|全\d+台|合計\d+台/;

  it('says the same breakdown on the overview, the access page, the guide and in /llms.txt', async () => {
    expect(facility.parking).toMatchObject({ regular: 7, accessible: 1 });
    expect(parkingSummary).toBe(summary);
    const overview = render(await OverviewPage());
    expect(overview.container).not.toHaveTextContent(otherCount);
    overview.unmount();

    const access = render(<AccessPage />);
    expect(access.container).not.toHaveTextContent(otherCount);
    expect(screen.getByRole('list', { name: '専用駐車場から受付までの順路' })).toHaveTextContent(`${summary}です`);
    access.unmount();

    const guide = render(<GuidePage />);
    expect(guide.container).not.toHaveTextContent(otherCount);
    expect(guide.container).toHaveTextContent(`射撃場専用の駐車場（${summary}）があります`);
    const facilityTable = screen.getByRole('table', { name: '駐車場・沿革など' });
    expect(within(facilityTable).getByRole('row', { name: /駐車場/ })).toHaveTextContent(
      `${facility.parking.name} ${summary}`,
    );
    guide.unmount();

    expect(buildLlmsTxt()).toContain(`射撃場専用の駐車場（${summary}）があります`);
    expect(buildLlmsTxt()).not.toMatch(otherCount);
  });

  it('gives search engines the total of both kinds of spaces and the same breakdown', () => {
    const { container } = render(<AccessPage />);
    const place = readJsonLd(container).find((node) => node['@type'] === 'SportsActivityLocation')!;
    expect(place.parkingFacility).toMatchObject({ totalSpaces: 8, isAccessibleForFree: true });
    const amenities = place.amenityFeature as { name: string; value: unknown }[];
    expect(amenities.find((feature) => feature.name === '駐車場')?.value).toBe(`${facility.parking.name}：${summary}`);
    expect(accessMetadata.description).toContain(`射撃場専用駐車場（${summary}）`);
  });
});

describe('shooting range competitions page', () => {
  it('lists how to apply to each competition held at the range, with the deadline rule and the form', () => {
    render(<CompetitionsPage />);
    const series = screen.getByRole('region', { name: '申込方法・資料' });
    const table = within(series).getAllByRole('table')[0]!;
    expect(within(table).getByRole('row', { name: /月例会/ })).toHaveTextContent('締切：開催日の3日前まで');
    expect(within(table).getByRole('row', { name: /冬季ランクリスト/ })).toHaveTextContent(
      '締切：期日の2週間前までに必着',
    );
    expect(
      within(within(table).getByRole('row', { name: /月例会/ })).getByRole('link', { name: /申込フォーム/ }),
    ).toHaveAttribute('href', 'https://forms.gle/PMy9ES3DSEY1Yuso6');
    expect(within(table).getByRole('link', { name: '冬季ランクリスト（G3）の案内' })).toHaveAttribute(
      'href',
      '/competitions/rank-list',
    );
  });

  it('gives the same ways to apply and addresses as the details of each competition', () => {
    render(<CompetitionsPage />);
    const table = within(screen.getByRole('region', { name: '申込方法・資料' })).getAllByRole('table')[0]!;
    const rankList = within(table).getByRole('row', { name: /冬季ランクリスト/ });
    // 令和8年度の要項は申込フォーム・メール・FAX だけを挙げる。電話番号を申込先に並べない
    expect(rankList).toHaveTextContent('申込フォーム・メール・FAX');
    expect(rankList).toHaveTextContent('FAX：046-833-6990');
    expect(rankList).toHaveTextContent('メール：yokosukarifle@gmail.com');
    expect(rankList).not.toHaveTextContent('電話：');
    expect(rankList).toHaveTextContent('電話での申込は受け付けていません');
    expect(rankList).toHaveTextContent('令和8年度の要項「18. 参加申込」による');
    expect(within(rankList).getByRole('link', { name: /申込フォーム/ })).toHaveAttribute(
      'href',
      'https://forms.gle/E1pTSoqR4feEPApH8',
    );
    const monthly = within(table).getByRole('row', { name: /月例会/ });
    expect(monthly).toHaveTextContent('電話：046-833-6990');
    expect(within(monthly).getByRole('link', { name: '046-833-6990' })).toHaveAttribute('href', 'tel:046-833-6990');
  });

  it('says which documents of this year are published and which are still to come, instead of a dash', () => {
    render(<CompetitionsPage />);
    const series = screen.getByRole('region', { name: '申込方法・資料' });
    const current = rankListFiscalYears[0]!;
    expect(series).toHaveTextContent(`${current.label} 冬季ランクリスト（G3）の資料`);
    expect(within(series).getByRole('link', { name: /要項を開く/ })).toHaveAttribute(
      'href',
      (current.documents.details as { url: string }).url,
    );
    expect(series).toHaveTextContent('射座割公開予定');
    const results = within(series).getByRole('link', { name: '成績を開く' });
    expect(results).toHaveAttribute('href', `/competitions/rank-list/results/${current.year}`);
    expect(results).not.toHaveAttribute('target');
    expect(series).not.toHaveTextContent(/(^|\s)-(\s|$)/);
  });

  it('points the class to the comparison of grades on the experience page', () => {
    render(<CompetitionsPage />);
    const lesson = screen.getByRole('region', { name: '教室' });
    expect(lesson).toHaveTextContent('小学4年生〜中学3年生');
    expect(within(lesson).getByRole('link', { name: /体験・教室・キッズ大会の違い/ })).toHaveAttribute(
      'href',
      '/shooting-range/beam-rifle#programs',
    );
  });
});

describe('range display font', () => {
  /**
   * 見出しの書体（public/fonts/range-display.woff2）に入れた文字。見出しに無い文字があると、その文字だけ本文の書体になって
   * 1つの見出しの中で書体が混ざる。見出しの文字を変えたら README の「見出しの書体」の手順で書体と一覧を作り直す
   */
  const fontChars = new Set(
    readFileSync(join(process.cwd(), 'app/_shooting-range/_lib/display-font-chars.txt'), 'utf8').replace(/\n/g, ''),
  );
  const pages = [
    ['施設トップ', () => OverviewPage()],
    ['ビームライフル体験', () => <BeamRiflePage />],
    ['利用案内・料金', () => <GuidePage />],
    ['大会・教室', () => <CompetitionsPage />],
    ['アクセス・駐車場', () => <AccessPage />],
    ['お知らせ', () => NewsPage()],
    ['サイトのヘッダー', () => <RangeSiteHeader locale="ja" />],
    [
      'お問い合わせ',
      () => (
        <ShootingRangeLayout>
          <p>content</p>
        </ShootingRangeLayout>
      ),
    ],
  ] as const;

  it.each(pages)('has every character of the display-font text in the font (%s)', async (_, Page) => {
    const { container } = render(await Page());
    const texts = [...container.querySelectorAll('[class*="font-range-display"]')].map((el) => el.textContent ?? '');
    expect(texts.length).toBeGreaterThan(0);
    expect([...new Set(texts.join(''))].filter((char) => !fontChars.has(char)).join('')).toBe('');
  });
});

describe.each(pages)('shooting range $label page text', ({ Page }) => {
  it('puts no space after a Japanese full stop', async () => {
    // JSX で文を行ごとに書くと、改行が空白になり「使います。 ビーム」のようになる（2026-12-07 に施設トップとアクセスで見つかった）
    const { container } = render(await Page());
    expect(container.textContent).not.toMatch(/。 +[\u3040-\u30ff\u4e00-\u9fff（「]/u);
  });
});

/**
 * 英語のページ（/en/shooting-range 以下。app/(en)/en/shooting-range のルートと同じ組み合わせ）
 *
 * 文は英語にし、予定表の予定名・お知らせ・現地の表記のように日本語のまま出す所には lang="ja" を付ける。
 * 協会のページ・公園や警察のサイトなど、日本語だけの行き先へのリンクには hreflang="ja" を付ける。
 */
const englishPages: [RangePageKey, () => React.ReactNode | Promise<React.ReactNode>][] = [
  ['overview', () => OverviewView({ locale: 'en' })],
  ['guide', () => GuideView({ locale: 'en' })],
  ['beamRifle', () => BeamRifleView({ locale: 'en' })],
  ['competitions', () => CompetitionsView({ locale: 'en' })],
  ['access', () => AccessView({ locale: 'en' })],
  ['news', () => NewsView({ locale: 'en' })],
];

/** 日本語の文字（仮名・漢字・全角の約物） */
const japaneseText = /[\u3040-\u30ff\u3400-\u9fff\uff00-\uffef〜、。「」（）・]/;

/** lang="ja" の部分（日本語のまま出す所）を除いた、画面の文字と読み上げの名前 */
function textOutsideJapanese(container: HTMLElement): string[] {
  const clone = container.cloneNode(true) as HTMLElement;
  for (const element of clone.querySelectorAll('[lang="ja"], script')) element.remove();
  const texts: string[] = [];
  const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(node.textContent ?? '');
  for (const element of clone.querySelectorAll('[aria-label], [alt], [title]')) {
    for (const attribute of ['aria-label', 'alt', 'title']) texts.push(element.getAttribute(attribute) ?? '');
  }
  return texts.filter((text) => text.trim());
}

describe.each(englishPages)('English shooting range %s page', (key, Page) => {
  const page = rangePages.en[key];

  it('has an English heading and marks itself in the English page navigation', async () => {
    mockCalendar({});
    render(await Page());
    expect(screen.getByRole('heading', { level: 1 }).textContent?.replace(/\s+/g, ' ').trim()).toBe(page.heading);
    const nav = screen.getByRole('navigation', { name: 'Range pages' });
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveAttribute('href', page.href);
    expect(page.href).toBe(key === 'overview' ? '/en/shooting-range' : `/en${rangePages.ja[key].href}`);
  });

  it('writes everything in English except the parts marked as Japanese', async () => {
    mockCalendar({});
    const { container } = render(await Page());
    const leftovers = textOutsideJapanese(container).filter((text) => japaneseText.test(text));
    expect(leftovers).toEqual([]);
  });

  it('links to the Japanese version of the same page and marks Japanese-only destinations', async () => {
    mockCalendar({});
    const { container } = render(await Page());
    const switcher = screen.getByRole('link', { name: '日本語' });
    expect(switcher).toHaveAttribute('href', rangePages.ja[key].href);
    expect(switcher).toHaveAttribute('hreflang', 'ja');
    expect(switcher).toHaveAttribute('lang', 'ja');
    // サイトの中の日本語だけのページ（/en で始まらないもの）へのリンクには hreflang="ja" を付ける
    const internal = [...container.querySelectorAll('a[href^="/"]')].filter(
      (link) => !link.getAttribute('href')!.startsWith('/en/') && link.getAttribute('href') !== '/en',
    );
    for (const link of internal) expect(link, link.getAttribute('href')!).toHaveAttribute('hreflang', 'ja');
  });

  it('declares the page in English in the structured data', async () => {
    mockCalendar({});
    const { container } = render(await Page());
    const graphs = [...container.querySelectorAll('script[type="application/ld+json"]')]
      .map((script) => JSON.parse(script.textContent ?? '{}') as { '@graph'?: Record<string, unknown>[] })
      .flatMap((data) => data['@graph'] ?? []);
    const webPage = graphs.find((node) => node['@type'] === 'WebPage');
    expect(webPage).toMatchObject({ inLanguage: 'en', url: `${siteConfig.baseUrl}${page.href}` });
    const place = graphs.find((node) => node['@type'] === 'SportsActivityLocation');
    expect(place).toMatchObject({
      name: 'Kurihama Flower Park Air Rifle Range',
      '@id': `${siteConfig.baseUrl}/shooting-range#place`,
    });
  });
});

describe('English range display font', () => {
  const fontChars = new Set(
    readFileSync(join(process.cwd(), 'app/_shooting-range/_lib/display-font-chars.txt'), 'utf8').replace(/\n/g, ''),
  );

  it.each([
    ...englishPages,
    ['header', () => <RangeSiteHeader locale="en" />],
    [
      'contact',
      () => (
        <RangeLayout locale="en">
          <p>content</p>
        </RangeLayout>
      ),
    ],
  ] as const)('has every character of the display-font text in the font (%s)', async (_, Page) => {
    mockCalendar({});
    const { container } = render(await Page());
    const texts = [...container.querySelectorAll('[class*="font-range-display"]')].map((el) => el.textContent ?? '');
    expect(texts.length).toBeGreaterThan(0);
    expect([...new Set(texts.join(''))].filter((char) => !fontChars.has(char)).join('')).toBe('');
  });
});

describe('language switch on the Japanese pages', () => {
  it.each(Object.keys(rangePages.ja) as RangePageKey[])('links %s to its English version', async (key) => {
    mockCalendar({});
    const Page = pages.find((page) => page.path === rangePages.ja[key].href)!.Page;
    render(await Page());
    const link = screen.getByRole('link', { name: 'English' });
    expect(link).toHaveAttribute('href', rangePages.en[key].href);
    expect(link).toHaveAttribute('hreflang', 'en');
    expect(link).toHaveAttribute('lang', 'en');
  });
});

describe('English range header and footer', () => {
  it('are in English and send association links to the Japanese site', () => {
    const { container } = render(
      <>
        <RangeSiteHeader locale="en" />
        <RangeSiteFooter locale="en" />
      </>,
    );
    expect(textOutsideJapanese(container).filter((text) => japaneseText.test(text))).toEqual([]);
    const association = screen.getByRole('navigation', { name: 'Association pages (in Japanese)' });
    for (const link of within(association).getAllByRole('link')) expect(link).toHaveAttribute('hreflang', 'ja');
    const range = screen.getByRole('navigation', { name: 'Shooting range' });
    expect(
      within(range)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(Object.values(rangePages.en).map((page) => page.href));
  });
});
