import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { competitionSeries, rankListFiscalYears } from '@/lib/competition-series';

import RankListPage from './rank-list/page';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));

describe('rank list page', () => {
  it('says which documents are still to come or not on the site, instead of a bare dash', () => {
    render(<RankListPage />);
    const table = screen.getByRole('table');
    const row = (label: string) => within(table).getByText(label).closest('tr')!;
    const current = row('令和8年度');
    expect(current).toHaveTextContent('12/5〜6・1/9〜10・2/13〜14');
    expect(within(current).getByRole('link', { name: /要項/ })).toHaveAttribute(
      'href',
      (rankListFiscalYears[0]!.documents.details as { url: string }).url,
    );
    expect(current).toHaveTextContent('9/10初版');
    expect(within(current).getAllByText('公開予定')).toHaveLength(1);
    expect(within(row('令和6年度')).getByText('未掲載')).toBeVisible();
    expect(within(table).queryByText('-')).toBeNull();
  });

  it('keeps the published links of past years', () => {
    render(<RankListPage />);
    const links = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
      .filter((href) => href?.includes('rank-list'));
    const published = rankListFiscalYears.flatMap((year) =>
      Object.values(year.documents).flatMap((document) => (document.status === 'published' ? [document.url] : [])),
    );
    expect(published.length).toBeGreaterThan(0);
    expect(links).toEqual(expect.arrayContaining(published));
  });

  it('links each year’s results to its results page in the same tab, not to a PDF', () => {
    render(<RankListPage />);
    const table = screen.getByRole('table');
    for (const year of ['2026', '2025', '2024']) {
      const label = rankListFiscalYears.find((fy) => fy.year === year)!.label;
      const results = within(within(table).getByText(label).closest('tr')!).getByRole('link', { name: '成績' });
      expect(results).toHaveAttribute('href', `/competitions/rank-list/results/${year}`);
      expect(results).not.toHaveAttribute('target');
    }
    expect(within(table).getAllByRole('link', { name: /要項/ })[0]).toHaveAttribute('target', '_blank');
  });

  it('states the application deadline from this year’s details', () => {
    render(<RankListPage />);
    expect(screen.getByText(/申込締切：各大会の期日の2週間前までに必着/)).toBeVisible();
  });

  it('offers only the ways to apply that this year’s details list: the form, email and fax, not the phone', () => {
    const { container } = render(<RankListPage />);
    const application = competitionSeries.find((series) => series.key === 'rank-list')!.application!;
    // 射撃場の大会・教室のページと同じデータから書く
    expect(screen.getByRole('link', { name: /申込フォーム/ })).toHaveAttribute('href', application.form);
    expect(screen.getByText('FAX・メールでもお申し込みいただけます')).toBeVisible();
    expect(screen.getByText(/FAX：046-833-6990/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'yokosukarifle@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:yokosukarifle@gmail.com',
    );
    // 電話での申込は正式には受けていない（協会に確認）。電話番号を申込先に並べず、受け付けないと書く
    expect(container).not.toHaveTextContent(/電話：|TEL/);
    expect(container).toHaveTextContent('電話での申込は受け付けていません');
    expect(container).toHaveTextContent('令和8年度の要項「18. 参加申込」');
    // 申込の前に受付名簿で申込状況を確かめられる（要項と申込フォームの案内）
    expect(screen.getByRole('link', { name: /受付名簿/ })).toHaveAttribute(
      'href',
      rankListFiscalYears[0]!.entryList!.url,
    );
  });
});
