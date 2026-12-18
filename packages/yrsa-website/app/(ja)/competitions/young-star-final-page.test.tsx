import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { youngStarFinal } from '@/lib/young-star-final';

import YoungStarFinalPage from './young-star-final/page';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));

describe('young star final page', () => {
  it('links this year’s row to the revised details, which give the new dates', () => {
    render(<YoungStarFinalPage />);
    const row = within(screen.getByRole('table')).getByText('令和8年度').closest('tr')!;
    const details = within(row).getByRole('link', { name: /要項/ });
    expect(details).toHaveAttribute('href', youngStarFinal.details);
    expect(details).toHaveAttribute('target', '_blank');
    expect(youngStarFinal.details).toContain('2027-02-19-young-star-final-details.pdf');
  });

  it('states the new dates, says they changed, and gives the deadline', () => {
    render(<YoungStarFinalPage />);
    expect(screen.getByText('期日：2027年2月19日（金）〜21日（日）')).toBeVisible();
    expect(screen.getByText(/2027年2月5日（金）〜7日（日）から変わりました/)).toBeVisible();
    expect(screen.getByText('申込締切：2027年1月20日（水）必着')).toBeVisible();
  });

  it('offers the form, the application sheet, and only the email and fax the details list', () => {
    const { container } = render(<YoungStarFinalPage />);
    const form = screen.getByRole('link', { name: /^申込フォーム/ });
    expect(form).toHaveAttribute('href', 'https://forms.gle/ujbbkVxB8DMVXBfZA');
    expect(form).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: /^大会参加申込書（Excel）/ })).toHaveAttribute(
      'href',
      youngStarFinal.applicationSheet,
    );
    expect(screen.getByText('FAX・メールでもお申し込みいただけます')).toBeVisible();
    expect(screen.getByRole('link', { name: youngStarFinal.contacts.email })).toHaveAttribute(
      'href',
      `mailto:${youngStarFinal.contacts.email}`,
    );
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
  });
});
