import type { Metadata } from 'next';
import Image from 'next/image';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconRankListImage from '../_assets/icon-rank-list.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: '冬季ランクリスト（G3）',
  description: '冬季ランクリスト競技会（G3）の大会要項。毎年12月・1月・2月に開催。',
  alternates: pageAlternates('/competitions/rank-list'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '冬季ランクリスト（G3）',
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
      details:
        'https://static.kanagawa-rifle.org/website/competitions/2026/2026-12-05-winter-10m-rank-list-details.pdf',
    },
  },
  {
    year: '2025',
    label: '令和7年度',
    links: {
      details:
        'https://static.kanagawa-rifle.org/website/competitions/2025/2025-12-06-winter-10m-rank-list-details.pdf',
      startLists:
        'https://static.kanagawa-rifle.org/website/competitions/2025/2025-12-06-winter-10m-rank-list-start-lists.pdf',
      results:
        'https://static.kanagawa-rifle.org/website/competitions/2025/2025-12-06-winter-10m-rank-list-results.pdf',
    },
  },
  {
    year: '2024',
    label: '令和6年度',
    links: {
      details: 'https://kraofficial.web.fc2.com/static/competitions/2024/2024-12-07-winter-ar-ap-rank-list-details.pdf',
      results:
        'https://static.kanagawa-rifle.org/website/competitions/2024/2024-12-07-winter-ar-ap-rank-list-results.pdf',
    },
  },
  {
    year: '2023',
    label: '令和5年度',
    links: {
      details: '/static/competitions/2023/2023-12-02-winter-rank-list-details.pdf',
    },
  },
];

export default function RankListPage() {
  return (
    <div className="w95-desktop">
      <Win95Window
        title="冬季ランクリスト（G3） - 横須賀市ライフル射撃協会"
        closeHref="/competitions"
        closeLabel="競技会の一覧へ戻る"
        status={['冬季ランクリスト（G3）要項', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions" />

        <div className="w95-field flex justify-center">
          <Image src={iconRankListImage} alt="冬季ランクリスト" />
        </div>

        <section className="w95-group flex flex-col gap-2">
          <h2 className="w95-group-title">参加ご希望の方はくりはま花の国射撃場まで！！</h2>
          <p>申込フォームからのお申し込みが便利です</p>
          <div>
            <Win95Button href="https://forms.gle/E1pTSoqR4feEPApH8" variant="primary" external>
              申込フォーム
            </Win95Button>
          </div>
          <p>電話・FAX・メールでもお申し込みいただけます</p>
          <div className="w95-field">
            <p className="font-bold">TEL／FAX：046-833-6990</p>
            <p className="font-bold">
              メール：<a href="mailto:yokosukarifle@gmail.com">yokosukarifle@gmail.com</a>
            </p>
          </div>
          <p className="text-xs">
            ※毎週月曜（祭日の週は翌日）は射場閉館日の為、電話での受付はできません
            <br />
            （メール及びFAXでは受付可能です）
          </p>
          <p className="font-bold">参加費は当日受付でお支払いください。</p>
          <p className="font-bold text-[#800000]">注意： 射座入りは開始時間の25分前です。</p>
        </section>

        <ScrollRegion label="ランクリストの日程" className="w95-field w95-flush overflow-x-auto">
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
          <p>
            毎年、12月・1月・2月、計6回全国の射撃場において、ARピストル・ARライフルのランキング大会を行っています。
            ランキング大会は「公認競技会の格付規定」に基づいて日本ライフル射撃協会の会員内で競い合います。
          </p>
        </section>

        <p className="w95-note">PDFファイルは新しいタブで開きます。</p>
      </Win95Window>
    </div>
  );
}
