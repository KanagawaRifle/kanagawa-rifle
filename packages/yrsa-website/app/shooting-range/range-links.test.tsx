import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { KeepParens } from './_components/keep-parens';
import { MoreLink } from './_components/more-link';

describe('KeepParens', () => {
  it('keeps a number such as 第305号 and a bracketed date each on one line', () => {
    const { container } = render(
      <p>
        <KeepParens text="日本ライフル射撃協会公認射撃場 第305号（平成12年2月19日）" />
      </p>,
    );
    expect(container).toHaveTextContent('日本ライフル射撃協会公認射撃場 第305号（平成12年2月19日）');
    expect([...container.querySelectorAll('.whitespace-nowrap')].map((span) => span.textContent)).toEqual([
      '第305号',
      '（平成12年2月19日）',
    ]);
  });
});

describe('MoreLink', () => {
  it('links within the site with an arrow that is not read out', () => {
    render(<MoreLink href="/shooting-range/guide">利用案内・料金の詳細</MoreLink>);
    const link = screen.getByRole('link', { name: '利用案内・料金の詳細' });
    expect(link).toHaveAttribute('href', '/shooting-range/guide');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens another site in a new tab and says so', () => {
    render(
      <MoreLink href="https://example.com/" external newTabLabel="（公園のホームページ・新しいタブで開きます）">
        公園のお花情報
      </MoreLink>,
    );
    const link = screen.getByRole('link', { name: '公園のお花情報（公園のホームページ・新しいタブで開きます）' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
