import type { Metadata } from 'next';
import Image from 'next/image';

import { pageAlternates } from '@/lib/metadata';
import { getRifleClassFiscalYears } from '@/lib/rifle-shooting-class';
import { getOpengraphImageUrl } from '@/lib/server';

import iconShootingClassImage from '../../_assets/icon-shooting-class.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../../_components';

export const metadata: Metadata = {
  title: 'ライフル射撃教室 大会結果',
  description: 'ライフル射撃教室の大会結果一覧。年度別に結果を閲覧できます。',
  alternates: pageAlternates('/competitions/rifle-shooting-class/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: 'ライフル射撃教室 結果',
          subtitle: '年度別大会結果一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default async function RifleShootingClassResultsPage() {
  const fiscalYears = await getRifleClassFiscalYears();

  return (
    <div className="w95-desktop">
      <Win95Window
        title="ライフル射撃教室 大会結果 - 横須賀市ライフル射撃協会"
        closeHref="/competitions/rifle-shooting-class"
        closeLabel="ライフル射撃教室の案内へ戻る"
        status={[`年度: ${fiscalYears.length}件`, '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/rifle-shooting-class" />

        <div className="w95-field flex flex-col items-center gap-2">
          <Image src={iconShootingClassImage} alt="ライフル射撃教室" />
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
              {fiscalYears.map((fy) => {
                // 令和: 2019年〜 (2019 = 令和元年)
                // 平成: 〜2018年 (2018 = 平成30年)
                const isReiwa = fy.year >= 2019;
                const eraYear = isReiwa ? fy.year - 2018 : fy.year - 1988;
                const eraName = isReiwa ? '令和' : '平成';
                const displayYear = isReiwa && eraYear === 1 ? '元' : eraYear;
                return (
                  <tr key={fy.year}>
                    <td className="font-bold">
                      {eraName}
                      {displayYear}年度
                    </td>
                    <td className="text-center">{fy.count}回</td>
                    <td className="text-center text-xs">
                      {fy.dateRange.start} ～ {fy.dateRange.end}
                    </td>
                    <td className="text-center">
                      <Win95Button href={`/competitions/rifle-shooting-class/results/${fy.year}`}>
                        結果を見る
                      </Win95Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ScrollRegion>

        <p className="w95-note">年度は4月から翌年3月までです。</p>
      </Win95Window>
    </div>
  );
}
