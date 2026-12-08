import type { Metadata } from 'next';
import Image from 'next/image';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconYoungStarImage from '../_assets/icon-young-star.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: 'ヤングスターファイナル（G3）',
  description: 'ヤングスターファイナル（G3）の大会要項。毎年2月に開催される小中学生大会。',
  alternates: pageAlternates('/competitions/young-star-final'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: 'ヤングスターファイナル（G3）',
          subtitle: '大会要項',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

interface FiscalYearData {
  year: string;
  label: string;
  links: {
    details?: string;
    startLists?: string;
    results?: string;
  };
}

const fiscalYears: FiscalYearData[] = [
  {
    year: '2026',
    label: '令和8年度',
    links: {
      details: 'https://static.kanagawa-rifle.org/website/competitions/2026/2027-02-05-young-star-final-details.pdf',
    },
  },
  {
    year: '2025',
    label: '令和7年度',
    links: {
      details: 'https://static.kanagawa-rifle.org/website/competitions/2025/2026-02-06-young-star-final-details.pdf',
      startLists:
        'https://static.kanagawa-rifle.org/website/competitions/2025/2026-02-06-young-star-final-start-lists.pdf',
      results: 'https://static.kanagawa-rifle.org/website/competitions/2025/2026-02-06-young-star-final-results.pdf',
    },
  },
];

export default function YoungStarFinalPage() {
  return (
    <div className="w95-desktop">
      <Win95Window
        title="ヤングスターファイナル（G3） - 横須賀市ライフル射撃協会"
        closeHref="/competitions"
        closeLabel="競技会の一覧へ戻る"
        status={['ヤングスターファイナル（G3）要項', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions" />

        <div className="w95-field flex justify-center">
          <Image src={iconYoungStarImage} alt="ヤングスターファイナル" />
        </div>

        <ScrollRegion label="年度ごとの要項と結果" className="w95-field w95-flush overflow-x-auto">
          <table className="w95-table">
            <thead>
              <tr>
                <th className="text-left">年度</th>
                <th className="text-center">要項</th>
                <th className="text-center">射座</th>
                <th className="text-center">成績</th>
              </tr>
            </thead>
            <tbody>
              {fiscalYears.map((fy) => (
                <tr key={fy.year}>
                  <td className="font-bold">{fy.label}</td>
                  <td className="text-center">
                    {fy.links.details ? (
                      <Win95Button href={fy.links.details} external>
                        要項
                      </Win95Button>
                    ) : (
                      <span className="text-[#808080]">-</span>
                    )}
                  </td>
                  <td className="text-center">
                    {fy.links.startLists ? (
                      <Win95Button href={fy.links.startLists} external>
                        射座
                      </Win95Button>
                    ) : (
                      <span className="text-[#808080]">-</span>
                    )}
                  </td>
                  <td className="text-center">
                    {fy.links.results ? (
                      <Win95Button href={fy.links.results} external>
                        成績
                      </Win95Button>
                    ) : (
                      <span className="text-[#808080]">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>

        <section className="w95-group">
          <h2 className="w95-group-title">大会概要</h2>
          <p>毎年2月に開催される小中学生を対象としたビームライフル射撃大会です。</p>
        </section>

        <p className="w95-note">PDFファイルは新しいタブで開きます。</p>
      </Win95Window>
    </div>
  );
}
