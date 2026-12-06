import type { Metadata } from 'next';
import type { StaticImageData } from 'next/image';
import Image from 'next/image';
import Link from 'next/link';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import headerDecorationImage from './_assets/header-decoration.gif';
import iconBigBoreImage from './_assets/icon-big-bore.gif';
import iconCitizensImage from './_assets/icon-citizens.gif';
import iconGpFinalImage from './_assets/icon-gp-final.gif';
import iconHuntingImage from './_assets/icon-hunting.gif';
import iconMonthlyImage from './_assets/icon-monthly.gif';
import iconRankListImage from './_assets/icon-rank-list.gif';
import iconShootingClassImage from './_assets/icon-shooting-class.gif';
import iconYoungStarImage from './_assets/icon-young-star.gif';
import { Win95Window, Win95Button } from './_components';

export const metadata: Metadata = {
  title: '競技会・大会',
  description:
    '横須賀市ライフル射撃協会が主催・共催する競技会一覧。月例会（G4）、冬季ランクリスト、大口径射撃大会、狩猟銃射撃大会、ライフル射撃教室など。',
  keywords: [
    'ライフル射撃大会',
    '月例会',
    '競技会',
    'エアライフル',
    'エアピストル',
    '横須賀',
    '神奈川県',
    '射撃教室',
    'ビームライフル',
    'ランクリスト',
  ],
  alternates: pageAlternates('/competitions'),
  openGraph: {
    title: '競技会・大会',
    description: '月例会、ランクリスト、大口径、狩猟銃、射撃教室など競技会情報。',
    images: [
      {
        url: getOpengraphImageUrl({
          title: '競技会・大会',
          subtitle: '主催・共催競技会一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

interface Competition {
  icon: StaticImageData;
  title: string;
  description: string;
  infoHref?: string;
  guidelinesHref?: string;
  resultsHref?: string;
}

const competitions: Competition[] = [
  {
    icon: iconMonthlyImage,
    title: '月例会（G4）',
    description:
      '久里浜花の国射撃場にて月１回行われている射撃大会です。参加をご希望の方は、要項をご確認のうえエントリーしてください。',
    guidelinesHref: '/competitions/monthly',
    resultsHref: '/competitions/monthly/results',
  },
  {
    icon: iconRankListImage,
    title: '冬季ランクリスト（G3）',
    description:
      '毎年、１２月・１月・２月、計６回全国の射撃場において、ＡＲピストル・ＡＲライフルのランキング大会を行っています。ランキング大会は「公認競技会の格付規定」に基づいて日本ライフル射撃協会の会員内で競い合います。',
    infoHref: '/competitions/rank-list',
    resultsHref: '/competitions/rank-list/results',
  },
  {
    icon: iconBigBoreImage,
    title: '大口径射撃大会',
    description:
      '横須賀ライフル射撃協会では、主に年4～5回の割合で埼玉県長瀞総合射撃場の300ｍを借りて大会を行っております。全日本や国際大会のように堅苦しい競技大会ではなくみんなで集まって楽しく鉄砲をぶっ放すという大会です。',
    guidelinesHref: '/competitions/big-bore',
    resultsHref: '/competitions/big-bore/results',
  },
  {
    icon: iconHuntingImage,
    title: '狩猟銃射撃大会',
    description: '空気銃狩猟の安全思想の啓発と銃の安全な取り扱いの習熟と、射撃技術の向上を目的としています。',
    guidelinesHref: '/competitions/hunting',
    resultsHref: '/competitions/hunting/results',
  },
  {
    icon: iconYoungStarImage,
    title: 'ヤングスターファイナル（G3）',
    description: '毎年2月に開催される小中学生大会です。',
    infoHref: '/competitions/young-star-final',
  },
  {
    icon: iconShootingClassImage,
    title: 'ライフル射撃教室',
    description:
      'ビームライフル射撃は、年齢制限や男女問わず、どなたでも体験できますが、「キッズ大会」は中学２年生まで出場資格が取れます。練習はいつでも出来ますので、どうぞ射撃場へいらしてみてください。',
    guidelinesHref: '/competitions/rifle-shooting-class',
    resultsHref: '/competitions/rifle-shooting-class/results',
  },
  {
    icon: iconCitizensImage,
    title: '横須賀市民体育大会',
    description: '毎年２月上旬頃に、横須賀市民大会 兼 防衛大学対抗戦として射撃大会を行っています。',
    resultsHref: '/competitions/citizens/results',
  },
  {
    icon: iconGpFinalImage,
    title: 'GPファイナル',
    description: '年間の月例会成績上位者によるファイナル形式の大会です。',
    guidelinesHref: '/competitions/gp-final',
    resultsHref: '/competitions/gp-final/results',
  },
];

/** 競技会1件をグループボックスに収める。見出しが名前を示すので、バナーの画像は飾りとして扱う */
function CompetitionGroup({ icon, title, description, infoHref, guidelinesHref, resultsHref }: Competition) {
  return (
    <section className="w95-group flex flex-col gap-2">
      <h2 className="w95-group-title">{title}</h2>
      <div className="w95-field flex justify-center">
        <Image src={icon} alt="" />
      </div>
      <p className="flex-1">{description}</p>
      <div className="flex flex-wrap gap-2">
        {infoHref && <Win95Button href={infoHref}>大会情報</Win95Button>}
        {guidelinesHref && <Win95Button href={guidelinesHref}>要項</Win95Button>}
        {resultsHref && <Win95Button href={resultsHref}>結果</Win95Button>}
      </div>
    </section>
  );
}

export default function CompetitionsPage() {
  return (
    <div className="w95-desktop">
      <Win95Window
        title="競技会・大会 - 横須賀市ライフル射撃協会"
        closeHref="/"
        closeLabel="ホームへ戻る"
        status={[`${competitions.length} 個の競技会`, '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <div className="w95-field flex flex-col items-center gap-4 sm:flex-row">
          <Image src="/images/og-cover.jpg" width={96} height={96} alt="横須賀市ライフル射撃協会のエンブレム" />
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <Image alt="競技・狩猟・大口径" src={headerDecorationImage} />
            <p>横須賀市ライフル射撃協会が主催・共催する競技会です。</p>
          </div>
        </div>

        <p>
          競技会は主に<Link href="/shooting-range">くりはま花の国エアライフル射撃場</Link>で開催されます（
          <Link href="/shooting-range/guide">利用案内</Link>・<Link href="/shooting-range/access">アクセス</Link>）。
        </p>

        <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {competitions.map((competition) => (
            <CompetitionGroup key={competition.title} {...competition} />
          ))}
        </div>
      </Win95Window>
    </div>
  );
}
