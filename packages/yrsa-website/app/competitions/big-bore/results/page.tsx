import type { Metadata } from 'next';
import Image from 'next/image';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconBigBoreImage from '../../_assets/icon-big-bore.gif';
import { ScrollRegion, Win95Toolbar, Win95Window } from '../../_components';

export const metadata: Metadata = {
  title: '長瀞大会結果',
  description: '大口径大会（長瀞大会）の結果一覧。',
  alternates: pageAlternates('/competitions/big-bore/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '長瀞大会結果',
          subtitle: '大口径大会結果一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

// P60 results (300m Prone 60 shots, 6 series)
const p60Results = [
  { rank: 1, name: 'M.H', prefecture: '神奈川', series: [100, 97, 96, 94, 97, 99], total: 583 },
  { rank: 2, name: 'T.T', prefecture: '千葉', series: [97, 98, 95, 96, 95, 97], total: 578 },
  { rank: 3, name: 'S.T', prefecture: '千葉', series: [96, 96, 97, 95, 94, 98], total: 576 },
  { rank: 4, name: 'K.K', prefecture: '神奈川', series: [93, 97, 93, 95, 93, 95], total: 566 },
  { rank: 5, name: 'E.S', prefecture: '千葉', series: [92, 96, 95, 93, 95, 93], total: 564 },
  { rank: 6, name: 'N.K', prefecture: '神奈川', series: [93, 88, 94, 94, 92, 96], total: 557 },
  { rank: 7, name: 'N.A', prefecture: '山梨', series: [93, 94, 91, 93, 92, 93], total: 556 },
  { rank: 8, name: 'S.T', prefecture: '神奈川', series: [92, 94, 89, 97, 93, 91], total: 556 },
  { rank: 9, name: 'T.H', prefecture: '神奈川', series: [94, 91, 86, 90, 95, 95], total: 551 },
  { rank: 10, name: 'T.M', prefecture: '千葉', series: [91, 89, 92, 92, 88, 89], total: 541 },
  { rank: 11, name: 'M.M', prefecture: '千葉', series: [88, 92, 91, 91, 79, 88], total: 529 },
  { rank: 12, name: 'M.K', prefecture: '神奈川', series: [92, 91, 71, 87, 87, 88], total: 516 },
  { rank: 13, name: 'M.Y', prefecture: '神奈川', series: [82, 89, 82, 87, 92, 83], total: 515 },
];

// CM40 results (300m Centimeter 40 shots, total only)
const cm40Results = [
  { rank: 1, name: 'M.K', prefecture: '千葉', total: 98 },
  { rank: 1, name: 'I.K', prefecture: '千葉', total: 98 },
  { rank: 3, name: 'H.S', prefecture: '神奈川', total: 97 },
  { rank: 4, name: 'H.T', prefecture: '千葉', total: 95 },
  { rank: 5, name: 'M.H', prefecture: '神奈川', total: 95 },
  { rank: 6, name: 'A.Z', prefecture: '山梨', total: 94 },
  { rank: 7, name: 'N.A', prefecture: '山梨', total: 92 },
  { rank: 8, name: 'Y.T', prefecture: '千葉', total: 84 },
  { rank: 9, name: 'O.A', prefecture: '千葉', total: 84 },
  { rank: 10, name: 'S.K', prefecture: '神奈川', total: 75 },
];

export default function BigBoreResultsPage() {
  return (
    <div className="w95-desktop">
      <Win95Window
        title="長瀞大会結果発表 - 横須賀市ライフル射撃協会"
        closeHref="/competitions/big-bore"
        closeLabel="大口径大会の要項へ戻る"
        status={['長瀞総合射撃場', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/big-bore" />

        <div className="w95-field flex flex-col items-center gap-2">
          <Image src={iconBigBoreImage} alt="大口径大会" />
          <h1 className="text-lg font-bold">長瀞大会結果発表</h1>
          <p className="font-bold">2013年10月26日（土）</p>
        </div>

        <section className="w95-group">
          <h2 className="w95-group-title">300m P60（プローン60発）</h2>
          <ScrollRegion label="300m P60（プローン60発）" className="w95-field w95-flush overflow-x-auto">
            <table className="w95-table min-w-[600px] text-xs">
              <thead>
                <tr>
                  <th className="w-12 text-center">順位</th>
                  <th className="w-16 text-center">氏名</th>
                  <th className="w-16 text-center">所属</th>
                  <th className="w-10 text-center">1</th>
                  <th className="w-10 text-center">2</th>
                  <th className="w-10 text-center">3</th>
                  <th className="w-10 text-center">4</th>
                  <th className="w-10 text-center">5</th>
                  <th className="w-10 text-center">6</th>
                  <th className="w-14 text-center">合計</th>
                </tr>
              </thead>
              <tbody>
                {p60Results.map((result, idx) => (
                  <tr key={`p60-${idx}`}>
                    <td className="text-center">{result.rank}</td>
                    <td className="text-center">{result.name}</td>
                    <td className="text-center">{result.prefecture}</td>
                    {result.series.map((score, i) => (
                      <td key={i} className="text-center">
                        {score}
                      </td>
                    ))}
                    <td className="text-center font-bold">{result.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </section>

        <section className="w95-group">
          <h2 className="w95-group-title">300m CM40（クラウンマッチ40発）</h2>
          <ScrollRegion label="300m CM40（クラウンマッチ40発）" className="w95-field w95-flush overflow-x-auto">
            <table className="w95-table min-w-[300px] text-xs">
              <thead>
                <tr>
                  <th className="w-12 text-center">順位</th>
                  <th className="w-20 text-center">氏名</th>
                  <th className="w-20 text-center">所属</th>
                  <th className="w-16 text-center">合計</th>
                </tr>
              </thead>
              <tbody>
                {cm40Results.map((result, idx) => (
                  <tr key={`cm40-${idx}`}>
                    <td className="text-center">{result.rank}</td>
                    <td className="text-center">{result.name}</td>
                    <td className="text-center">{result.prefecture}</td>
                    <td className="text-center font-bold">{result.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </section>

        <p className="w95-note">注: プライバシー保護のため、氏名はイニシャル表記となっています。</p>
      </Win95Window>
    </div>
  );
}
