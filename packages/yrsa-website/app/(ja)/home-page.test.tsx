import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { youngStarFinal } from '@/lib/young-star-final';

import HomePage from './page';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
vi.mock('./_components', () => ({ LazyGoogleCalendar: () => <div aria-label="calendar fixture" /> }));
vi.mock('@/lib/env', () => ({
  env: { GOOGLE_CALENDAR_API_KEY: 'fixture', GOOGLE_CALENDAR_ID_MAIN: 'main', GOOGLE_CALENDAR_ID_ANNUAL: 'annual' },
}));

describe('home page', () => {
  it('announces the young star final with its new dates, the details, the form and the competition page', () => {
    render(<HomePage />);
    const card = screen.getByRole('heading', { name: /ヤングスターファイナル/ }).closest('section')!;
    expect(card).toHaveTextContent('2027年2月19日（金）〜21日（日）');
    expect(card).toHaveTextContent('2027年2月5日（金）〜7日（日）から変更になりました');
    expect(card).toHaveTextContent('2027年1月20日（水）必着');
    expect(within(card).getByRole('link', { name: /要項（PDF）/ })).toHaveAttribute('href', youngStarFinal.details);
    expect(within(card).getByRole('link', { name: /申込フォーム/ })).toHaveAttribute('href', youngStarFinal.form);
    expect(within(card).getByRole('link', { name: /大会のご案内/ })).toHaveAttribute(
      'href',
      '/competitions/young-star-final',
    );
  });
});
