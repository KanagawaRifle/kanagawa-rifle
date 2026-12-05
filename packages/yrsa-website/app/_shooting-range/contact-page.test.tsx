import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { siteConfig } from '@/lib/config';
import type { Locale } from '@/lib/i18n';
import { shootingRange } from '@/lib/shooting-range';

import { RangeLayout } from './_components/range-layout';
import { contactMetadata, ContactView } from './_views/contact';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));

function readJsonLd(container: HTMLElement): Record<string, unknown>[] {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => {
    const data = JSON.parse(script.textContent ?? '') as Record<string, unknown>;
    return (data['@graph'] as Record<string, unknown>[] | undefined) ?? [data];
  });
}

/** 日本語の文字（仮名・漢字・全角の約物） */
const japaneseText = /[぀-ヿ㐀-鿿＀-￯〜、。「」（）・]/;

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

describe('shooting range contact page', () => {
  it('has its own heading under the range, without marking a page in the section navigation', () => {
    render(<ContactView locale="ja" />);
    expect(screen.getByRole('heading', { level: 1, name: 'お問い合わせ' })).toBeVisible();
    const sectionNav = screen.getByRole('navigation', { name: '射撃場のページ' });
    // ページ切り替えは6つのまま（幅 360px で1行に収める）
    expect(within(sectionNav).getAllByRole('link')).toHaveLength(6);
    expect(within(sectionNav).queryByRole('link', { current: 'page' })).toBeNull();
    const breadcrumb = screen.getByRole('navigation', { name: 'パンくずリスト' });
    expect(within(breadcrumb).getByRole('link', { name: '射撃場' })).toHaveAttribute('href', '/shooting-range');
    expect(within(breadcrumb).getByText('お問い合わせ')).toHaveAttribute('aria-current', 'page');
    const english = screen.getByRole('link', { name: 'English' });
    expect(english).toHaveAttribute('href', '/en/shooting-range/contact');
    expect(english).toHaveAttribute('hreflang', 'en');
  });

  it('offers the form and says when to call instead', () => {
    render(<ContactView locale="ja" />);
    const form = screen.getByRole('region', { name: 'お問い合わせフォーム' });
    for (const label of ['お名前', 'メールアドレス', '電話番号', 'お問い合わせ内容']) {
      expect(within(form).getByLabelText(label)).toBeRequired();
    }
    expect(screen.getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
    expect(screen.getByRole('link', { name: '利用カレンダー' })).toHaveAttribute('href', '/shooting-range#days');
    expect(screen.getByRole('link', { name: '利用案内' })).toHaveAttribute('href', '/shooting-range/guide#faq');
    // ページ切り替えにも同じ名前のリンクがある
    expect(
      screen.getAllByRole('link', { name: 'ビームライフル体験' }).map((link) => link.getAttribute('href')),
    ).toContain('/shooting-range/beam-rifle#faq');
  });

  it('points metadata and structured data at this page as a contact page in each language', () => {
    const metadata = contactMetadata('ja');
    expect(metadata.alternates?.canonical).toBe('/shooting-range/contact');
    expect(metadata.alternates?.languages).toEqual({
      ja: '/shooting-range/contact',
      en: '/en/shooting-range/contact',
      'x-default': '/shooting-range/contact',
    });
    expect(metadata.openGraph).toMatchObject({ url: '/shooting-range/contact', locale: 'ja_JP' });
    const { container } = render(<ContactView locale="ja" />);
    expect(readJsonLd(container).find((node) => node['@type'] === 'ContactPage')).toMatchObject({
      url: `${siteConfig.baseUrl}/shooting-range/contact`,
      inLanguage: 'ja',
    });
  });

  it.each([
    ['ja', '射撃場へのお問い合わせ', 'お問い合わせフォーム', '/shooting-range/contact'],
    ['en', 'Contact the range', 'Contact form', '/en/shooting-range/contact'],
  ] as const)(
    'is linked from the contact details at the foot of every range page (%s)',
    (locale: Locale, region, link, href) => {
      render(
        <RangeLayout locale={locale}>
          <p>content</p>
        </RangeLayout>,
      );
      const contact = screen.getByRole('region', { name: region });
      expect(within(contact).getByRole('link', { name: link })).toHaveAttribute('href', href);
    },
  );
});

describe('English shooting range contact page', () => {
  it('has an English heading and links back to the Japanese version', () => {
    render(<ContactView locale="en" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Contact' })).toBeVisible();
    const sectionNav = screen.getByRole('navigation', { name: 'Range pages' });
    expect(within(sectionNav).getAllByRole('link')).toHaveLength(6);
    expect(within(sectionNav).queryByRole('link', { current: 'page' })).toBeNull();
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumb).getByRole('link', { name: 'Shooting range' })).toHaveAttribute(
      'href',
      '/en/shooting-range',
    );
    expect(within(breadcrumb).getByText('Contact')).toHaveAttribute('aria-current', 'page');
    const japanese = screen.getByRole('link', { name: '日本語' });
    expect(japanese).toHaveAttribute('href', '/shooting-range/contact');
    expect(japanese).toHaveAttribute('hreflang', 'ja');
  });

  it('offers the form in English and links to the English pages', () => {
    const { container } = render(<ContactView locale="en" />);
    const form = screen.getByRole('region', { name: 'Contact form' });
    for (const label of ['Name', 'Email address', 'Phone number', 'Message']) {
      expect(within(form).getByLabelText(label)).toBeRequired();
    }
    expect(screen.getByRole('link', { name: 'range calendar' })).toHaveAttribute('href', '/en/shooting-range#days');
    // ページ切り替えにも同じ名前のリンクがある
    const hrefs = (name: string) => screen.getAllByRole('link', { name }).map((link) => link.getAttribute('href'));
    expect(hrefs('Guide & Fees')).toContain('/en/shooting-range/guide#faq');
    expect(hrefs('Beam Rifle')).toContain('/en/shooting-range/beam-rifle#faq');
    expect(textOutsideJapanese(container).filter((text) => japaneseText.test(text))).toEqual([]);
  });

  it('declares an English contact page in the metadata and structured data', () => {
    const metadata = contactMetadata('en');
    expect(metadata.alternates?.canonical).toBe('/en/shooting-range/contact');
    expect(metadata.openGraph).toMatchObject({ url: '/en/shooting-range/contact', locale: 'en_US' });
    const { container } = render(<ContactView locale="en" />);
    expect(readJsonLd(container).find((node) => node['@type'] === 'ContactPage')).toMatchObject({
      url: `${siteConfig.baseUrl}/en/shooting-range/contact`,
      inLanguage: 'en',
    });
  });
});
