import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import RifleShootingClassPage, { metadata } from './rifle-shooting-class/page';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));

describe('rifle shooting class page', () => {
  it('describes the class in structured data as held every Tuesday and Thursday evening for grades 4 to 9', () => {
    const { container } = render(<RifleShootingClassPage />);
    const data = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}',
    ) as Record<string, unknown>;
    expect(data).toMatchObject({
      '@type': 'EventSeries',
      name: 'ライフル射撃教室（ジュニアアカデミー）',
      audience: { audienceType: '小学4年生〜中学3年生' },
      eventSchedule: {
        repeatFrequency: 'P1W',
        byDay: ['https://schema.org/Tuesday', 'https://schema.org/Thursday'],
        startTime: '17:00',
        endTime: '20:00',
      },
    });
    // 以前の「毎月土曜日」は教室の募集案内（毎週火曜日・木曜日）と食い違っていた
    expect(JSON.stringify(data)).not.toContain('Saturday');
    expect(String(data.description)).toContain('休場日の場合は翌日');
  });

  it('gives the same grades in the text and the page description', () => {
    render(<RifleShootingClassPage />);
    expect(screen.getByText(/ライフル射撃教室は小学4年生〜中学3年生が対象/)).toBeVisible();
    expect(metadata.description).toContain('小学4年生〜中学3年生');
  });
});
