import type { Metadata } from 'next';
import Image from 'next/image';

import { getFiscalYears } from '@/lib/competitions';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconMonthlyImage from '../../_assets/icon-monthly.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../../_components';
import { ApiDocsModal } from '../../_components/api-docs-modal';

export const metadata: Metadata = {
  title: '月例会（G4）結果',
  description: '月例会（G4）の大会結果一覧。年度別に結果を閲覧できます。',
  alternates: pageAlternates('/competitions/monthly/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '月例会（G4）結果',
          subtitle: '年度別大会結果一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default async function MonthlyResultsPage() {
  const fiscalYears = await getFiscalYears();

  return (
    <div className="w95-desktop">
      <Win95Window
        title="月例会（G4）結果 - 横須賀市ライフル射撃協会"
        closeHref="/competitions/monthly"
        closeLabel="月例会の要項へ戻る"
        status={[`年度: ${fiscalYears.length}件`, '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <div className="flex items-center justify-between gap-2">
          <Win95Toolbar backHref="/competitions/monthly" />
          <ApiDocsModal
            trigger={
              <button type="button" className="w95-button">
                API
              </button>
            }
          />
        </div>

        <div className="w95-field flex flex-col items-center gap-2">
          <Image src={iconMonthlyImage} alt="月例会" />
          <p className="font-bold">大会結果一覧</p>
        </div>

        <ScrollRegion label="年度ごとの大会結果" className="w95-field w95-flush overflow-x-auto">
          <table className="w95-table">
            <thead>
              <tr>
                <th className="text-left">年度</th>
                <th className="text-center">開催回数</th>
                <th className="text-center">期間</th>
                <th className="text-center">詳細</th>
              </tr>
            </thead>
            <tbody>
              {fiscalYears.map((fy) => (
                <tr key={fy.year}>
                  <td className="font-bold">{fy.year}年度</td>
                  <td className="text-center">{fy.count}回</td>
                  <td className="text-center text-xs">
                    {fy.dateRange.start} ～ {fy.dateRange.end}
                  </td>
                  <td className="text-center">
                    <Win95Button href={`/competitions/monthly/results/${fy.year}`}>結果を見る</Win95Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>

        <p className="w95-note">年度は4月から翌年3月までです。</p>
      </Win95Window>
    </div>
  );
}
