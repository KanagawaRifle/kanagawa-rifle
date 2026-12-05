import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { Metadata } from 'next';
import { describe, expect, it, vi } from 'vitest';

import { siteConfig } from '@/lib/config';
import {
  accessSummary,
  airGunPermit,
  beamRifleExperience,
  beamRifleRental,
  beamRifleTotals,
  disabilityDiscount,
  facility,
  formatDate,
  formatYen,
  hourlyFees,
  infoUpdatedAt,
  openingHours,
  parkLinks,
  parkManagement,
  shootingRange,
  shootingRangeDirectionsUrl,
  toInternationalPhone,
  visitInfo,
} from '@/lib/shooting-range';

import sitemap from '../sitemap';
import AccessPage, { metadata as accessMetadata } from './access/page';
import BeamRiflePage, { metadata as beamRifleMetadata } from './beam-rifle/page';
import GuidePage, { metadata as guideMetadata } from './guide/page';
import ShootingRangeLayout from './layout';
import OverviewPage, { metadata as overviewMetadata } from './page';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
vi.mock('./_components/lazy-modern-calendar', () => ({ LazyModernCalendar: () => <div>calendar fixture</div> }));

type JsonLdNode = Record<string, unknown>;

/** 外部サイトのうち、構造化データやリンクで指してよいもの */
const allowedExternalUrls = [airGunPermit.policeGuide.url, ...Object.values<string>(parkLinks)];

function readJsonLd(container: HTMLElement): JsonLdNode[] {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => {
    const data = JSON.parse(script.textContent ?? '') as JsonLdNode;
    return (data['@graph'] as JsonLdNode[] | undefined) ?? [data];
  });
}

const pages = [
  {
    label: 'overview',
    Page: OverviewPage,
    metadata: overviewMetadata,
    path: '/shooting-range',
    heading: shootingRange.name,
    nav: '施設概要',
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
    nav: '射撃体験',
  },
  {
    label: 'access',
    Page: AccessPage,
    metadata: accessMetadata,
    path: '/shooting-range/access',
    heading: 'アクセス・駐車場',
    nav: 'アクセス',
  },
] satisfies { label: string; Page: () => React.ReactNode; metadata: Metadata; [key: string]: unknown }[];

describe.each(pages)('shooting range $label page', ({ Page, metadata, path, heading, nav }) => {
  it('has its own heading and marks itself in the section navigation', () => {
    render(<Page />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    const sectionNav = screen.getByRole('navigation', { name: '射撃場のページ' });
    expect(within(sectionNav).getByRole('link', { name: nav })).toHaveAttribute('aria-current', 'page');
    expect(within(sectionNav).getAllByRole('link')).toHaveLength(4);
  });

  it('puts the breadcrumb and the section navigation above the heading', () => {
    render(<Page />);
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

  it('describes the range with structured data on the site domain only', () => {
    const { container } = render(<Page />);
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
    expect(within(contact).getByText(new RegExp(parkManagement.manager))).toBeVisible();
  });

  it('gives search engines the date the range information last changed', () => {
    const rangeEntries = sitemap().filter((entry) => entry.url.includes('/shooting-range'));
    expect(rangeEntries).toHaveLength(4);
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
  it('introduces the range without a section for each kind of visitor, linking the beam rifle experience', () => {
    render(<OverviewPage />);
    expect(screen.queryByRole('region', { name: '目的別のご案内' })).toBeNull();
    expect(screen.getByRole('link', { name: 'ビームライフルで射撃を体験' })).toHaveAttribute(
      'href',
      '/shooting-range/beam-rifle',
    );
  });

  it('sums up the beam rifle experience and links to its page', () => {
    render(<OverviewPage />);
    const experience = screen.getByRole('region', { name: 'ビームライフル射撃体験' });
    expect(experience).toHaveTextContent(openingHours.beamRifle.eligibility);
    expect(experience).toHaveTextContent(formatYen(beamRifleTotals[0]!.resident));
    expect(within(experience).getByRole('link', { name: '体験の流れと料金' })).toHaveAttribute(
      'href',
      '/shooting-range/beam-rifle',
    );
  });

  it('shows the opening status for today next to the quick facts', () => {
    render(<OverviewPage />);
    expect(screen.getByRole('region', { name: '本日の開場状況' })).toBeVisible();
  });

  it('lists the beam pistol lane without a rental and step-free access to the lanes', () => {
    render(<OverviewPage />);
    const table = screen.getByRole('table', { name: '射撃場の施設情報' });
    expect(within(table).getByRole('row', { name: /ビームピストル/ })).toHaveTextContent('貸し出しはありません');
    expect(within(table).getByRole('row', { name: /バリアフリー/ })).toHaveTextContent(visitInfo.wheelchair);
    expect(within(table).getByRole('row', { name: /沿革/ })).toHaveTextContent('1999年');
    expect(within(table).getByRole('row', { name: /空調/ })).toHaveTextContent(facility.airConditioning);
    expect(within(table).getByRole('row', { name: /ペレット・標的紙/ })).toHaveTextContent('頒布');
    expect(within(table).getByRole('row', { name: /使用可能な銃/ })).toHaveTextContent('トイガン');
  });

  it('links the quick facts to the schedule, fee table, directions and the range phone', () => {
    render(<OverviewPage />);
    const facts = screen.getByRole('region', { name: '基本情報' });
    expect(within(facts).getByRole('link', { name: '予定を見る' })).toHaveAttribute(
      'href',
      '/shooting-range/guide#schedule',
    );
    expect(within(facts).getByRole('link', { name: '料金表' })).toHaveAttribute('href', '/shooting-range/guide#fees');
    expect(within(facts).getByRole('link', { name: '行き方' })).toHaveAttribute('href', '/shooting-range/access');
    expect(within(facts).getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
  });
});

describe('shooting range guide page', () => {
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
      'お子さま',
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
    expect(item('車椅子')).toHaveTextContent(`障害者用の区画（${facility.parking.accessible}台）`);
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
    expect(within(byCar).getByRole('row', { name: new RegExp(facility.parking.name) })).toBeVisible();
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

  it('explains where the range is inside the park and links to the visit flow', () => {
    render(<AccessPage />);
    const inPark = screen.getByRole('region', { name: '公園内の場所' });
    expect(within(inPark).getByText(/アーチェリー場を抜けた先/)).toBeVisible();
    expect(within(inPark).getByRole('link', { name: 'ご利用の流れ' })).toHaveAttribute(
      'href',
      '/shooting-range/guide#flow',
    );
  });
});
