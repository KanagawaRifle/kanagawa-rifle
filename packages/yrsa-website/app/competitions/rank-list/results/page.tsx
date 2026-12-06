import type { Metadata } from 'next';
import Image from 'next/image';

import { pageAlternates } from '@/lib/metadata';
import { getRankListResults } from '@/lib/rank-list';
import { getOpengraphImageUrl } from '@/lib/server';

import iconRankListImage from '../../_assets/icon-rank-list.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../../_components';

export const metadata: Metadata = {
  title: '冬季ランクリスト（G3）結果',
  description: '冬季ランクリスト競技会（G3）の大会結果一覧。年度別に結果を閲覧できます。',
  alternates: pageAlternates('/competitions/rank-list/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '冬季ランクリスト（G3）結果',
          subtitle: '年度別大会結果一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default async function RankListResultsPage() {
  const years = await getRankListResults();

  return (
    <div className="w95-desktop">
      <Win95Window
        title="冬季ランクリスト（G3）結果 - 横須賀市ライフル射撃協会"
        closeHref="/competitions/rank-list"
        closeLabel="冬季ランクリストの要項へ戻る"
        status={[`年度: ${years.length}件`, '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/rank-list" />

        <div className="w95-field flex flex-col items-center gap-2">
          <Image src={iconRankListImage} alt="冬季ランクリスト" />
          <p className="font-bold">大会結果一覧</p>
        </div>

        <ScrollRegion label="年度ごとの大会結果" className="w95-field w95-flush overflow-x-auto">
          <table className="w95-table">
            <thead>
              <tr>
                <th className="text-left">年度</th>
                <th className="text-center">大会</th>
                <th className="text-center">詳細</th>
              </tr>
            </thead>
            <tbody>
              {years.map(({ year, rounds }) => (
                <tr key={year}>
                  <td className="font-bold">{year}年度</td>
                  {/* 開催した月を古い順に（12月・1月・2月） */}
                  <td className="text-center text-xs">
                    {rounds
                      .map((round) => `${Number(round.month.slice(5))}月`)
                      .reverse()
                      .join('・')}
                  </td>
                  <td className="text-center">
                    <Win95Button href={`/competitions/rank-list/results/${year}`}>結果を見る</Win95Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </Win95Window>
    </div>
  );
}
