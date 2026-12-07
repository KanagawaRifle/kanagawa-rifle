import type { Metadata } from 'next';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import { ScrollRegion, Win95Toolbar, Win95Window } from '../../_components';

export const metadata: Metadata = {
  title: 'GPファイナル結果',
  description: 'グランプリファイナル（市民大会 兼 防衛大学対抗戦）の結果一覧。',
  alternates: pageAlternates('/competitions/gp-final/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: 'GPファイナル結果',
          subtitle: '大会結果一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

// 2017年2月12日 ARS60の部
const ars60Results = [
  { rank: 1, relay: '1-1', name: '鈴木　啓子', affiliation: '', scores: [83, 87, 89, 84], total: 343, x: 0 },
];

// 2017年2月12日 ハンティングの部
const huntingResults = [
  { rank: 1, relay: '1-5', name: '浅羽　雅仁', affiliation: '', scores: [340, 0, 0, 0], total: 340, x: 0, note: '' },
  { rank: 2, relay: '1-9', name: '仁禮　正美', affiliation: '', scores: [330, 0, 0, 0], total: 330, x: 0, note: '' },
  { rank: 3, relay: '1-3', name: '岩間　隆', affiliation: '', scores: [320, 0, 0, 0], total: 320, x: 0, note: '' },
  { rank: 4, relay: '1-10', name: '坂本　俊介', affiliation: '', scores: [240, 0, 0, 0], total: 240, x: 0, note: '' },
  { rank: 5, relay: '1-8', name: '鈴木　秀一', affiliation: '', scores: [230, 0, 0, 0], total: 230, x: 0, note: '' },
  { rank: 6, relay: '1-6', name: '成田　耕二', affiliation: '', scores: [220, 0, 0, 0], total: 220, x: 0, note: '' },
  { rank: 7, relay: '1-1', name: '柴田　正一', affiliation: '', scores: [0, 0, 0, 0], total: 0, x: 0, note: 'DNS' },
  { rank: 7, relay: '1-2', name: '細澤　幸司', affiliation: '', scores: [0, 0, 0, 0], total: 0, x: 0, note: 'DNS' },
  { rank: 7, relay: '1-4', name: '鈴木　康平', affiliation: '', scores: [0, 0, 0, 0], total: 0, x: 0, note: 'DNS' },
  { rank: 7, relay: '1-7', name: '森　唯一', affiliation: '', scores: [0, 0, 0, 0], total: 0, x: 0, note: 'DNS' },
];

export default function GPFinalResultsPage() {
  return (
    <div className="w95-desktop">
      <Win95Window
        title="GPファイナル結果 - 横須賀市ライフル射撃協会"
        closeHref="/competitions/gp-final"
        closeLabel="GPファイナルの要項へ戻る"
        status={['市民大会 兼 防衛大学対抗戦', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/gp-final" />

        <div className="w95-field flex flex-col items-center gap-1 text-center">
          <h1 className="text-lg font-bold">横須賀市民大会</h1>
          <p>兼 防衛大学対抗戦</p>
          <p className="mt-1 font-bold">2017年2月12日</p>
        </div>

        <section className="w95-group">
          <h2 className="w95-group-title">ARS60の部</h2>
          <ScrollRegion label="ARS60の部" className="w95-field w95-flush overflow-x-auto">
            <table className="w95-table min-w-[550px] text-xs">
              <thead>
                <tr>
                  <th className="w-12 text-center">順位</th>
                  <th className="w-14 text-center">射群</th>
                  <th className="w-20 text-center">氏名</th>
                  <th className="w-14 text-center">所属</th>
                  <th className="w-10 text-center">1</th>
                  <th className="w-10 text-center">2</th>
                  <th className="w-10 text-center">3</th>
                  <th className="w-10 text-center">4</th>
                  <th className="w-12 text-center">合計</th>
                  <th className="w-10 text-center">X</th>
                </tr>
              </thead>
              <tbody>
                {ars60Results.map((result, idx) => (
                  <tr key={`ars60-${idx}`}>
                    <td className="text-center">{result.rank}</td>
                    <td className="text-center">{result.relay}</td>
                    <td className="text-center">{result.name}</td>
                    <td className="text-center">{result.affiliation || '-'}</td>
                    {result.scores.map((score, i) => (
                      <td key={i} className="text-center">
                        {score}
                      </td>
                    ))}
                    <td className="text-center font-bold">{result.total}</td>
                    <td className="text-center">{result.x}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </section>

        <section className="w95-group">
          <h2 className="w95-group-title">ハンティングの部</h2>
          <ScrollRegion label="ハンティングの部" className="w95-field w95-flush overflow-x-auto">
            <table className="w95-table min-w-[650px] text-xs">
              <thead>
                <tr>
                  <th className="w-12 text-center">順位</th>
                  <th className="w-14 text-center">射群</th>
                  <th className="w-20 text-center">氏名</th>
                  <th className="w-14 text-center">所属</th>
                  <th className="w-10 text-center">1</th>
                  <th className="w-10 text-center">2</th>
                  <th className="w-10 text-center">3</th>
                  <th className="w-10 text-center">4</th>
                  <th className="w-12 text-center">合計</th>
                  <th className="w-10 text-center">X</th>
                  <th className="w-16 text-center">備考</th>
                </tr>
              </thead>
              <tbody>
                {huntingResults.map((result, idx) => (
                  <tr key={`hunting-${idx}`}>
                    <td className="text-center">{result.rank}</td>
                    <td className="text-center">{result.relay}</td>
                    <td className="text-center">{result.name}</td>
                    <td className="text-center">{result.affiliation || '-'}</td>
                    {result.scores.map((score, i) => (
                      <td key={i} className="text-center">
                        {score}
                      </td>
                    ))}
                    <td className="text-center font-bold">{result.total}</td>
                    <td className="text-center">{result.x}</td>
                    <td className="text-center text-[#800000]">{result.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </section>

        <p className="w95-note">
          <span className="font-bold">DNS:</span> Did Not Start（棄権）
        </p>
      </Win95Window>
    </div>
  );
}
