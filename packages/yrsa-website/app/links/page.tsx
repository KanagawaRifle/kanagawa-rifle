import type { Metadata } from 'next';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import { type LinkItem, LiquidGlassBackground, LiquidGlassList, LiquidGlassNav } from './_components';

export const metadata: Metadata = {
  title: 'リンクのページ',
  description: 'リンクのページ。神奈川県、横須賀市ライフル射撃協会の公式サイト。',
  alternates: pageAlternates('/links'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: 'リンク集',
          subtitle: '関連団体・施設へのリンク',
          theme: 'glass',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

/**
 * リンク先のまとまり
 *
 * 説明は名前の繰り返しにならないときだけ書く。協会は全国・神奈川県・近隣の都県・その他の順に並べる。
 */
const groups: { id: string; title: string; links: LinkItem[] }[] = [
  {
    id: 'associations',
    title: '協会・連盟',
    links: [
      {
        href: 'http://www.riflesports.jp/',
        image: '/images/links/riflesports.jp.png',
        title: '日本ライフル射撃協会',
        description: 'ライフル射撃の中央競技団体',
      },
      {
        href: 'https://kraofficial.web.fc2.com/',
        image: '/images/links/kanagawa-rifle.org.png',
        title: '神奈川県ライフル射撃協会',
        description: '本協会の上部団体',
      },
      {
        href: 'https://www.tokyo-rifle.org/',
        image: '/images/links/tokyo-rifle.org.png',
        title: '東京都ライフル射撃協会',
      },
      {
        href: 'http://www.cra1964.sakura.ne.jp/',
        image: '/images/links/cra1964.sakura.ne.jp.png',
        title: '千葉県ライフル射撃協会',
      },
      {
        href: 'http://web.thn.jp/s-rifle/',
        image: '/images/links/web.thn.jp.s-rifle.png',
        title: '静岡県ライフル射撃協会',
      },
      {
        href: 'https://www.rifle-aichi.org/',
        image: '/images/links/rifle-aichi.org.png',
        title: '愛知県ライフル射撃協会',
      },
      {
        href: 'http://www.mastersrifle.npo-jp.net/',
        image: '/images/links/mastersrifle.npo-jp.net.png',
        title: '日本マスターズライフル射撃連合',
        description: '35歳以上なら誰でも入れます',
      },
      {
        href: 'https://jpssf.com/',
        image: '/images/links/jpssf.com.png',
        title: '日本障害者スポーツ射撃連盟',
        description: 'パラ射撃の競技団体',
      },
      {
        href: 'http://yokosuka-sports.jp/',
        image: '/images/links/yokosuka-sports.jp.png',
        title: '横須賀市スポーツ協会',
      },
    ],
  },
  {
    id: 'ranges',
    title: '射撃場',
    links: [
      {
        href: 'https://www.nagatoro-shooting.jp/',
        image: '/images/links/nagatoro-shooting.jp.png',
        title: '埼玉県長瀞総合射撃場',
        description: '大口径射撃大会でお世話になっている射撃場です',
      },
      {
        href: 'http://www.isehara-shooting.jp/',
        image: '/images/links/isehara-shooting.jp.png',
        title: '神奈川県立伊勢原射撃場',
      },
    ],
  },
  {
    id: 'shops',
    title: '銃砲店',
    links: [
      {
        href: 'https://www.rs-ennis.com/',
        image: '/images/links/rs-ennis.com.png',
        title: 'ライフルショップエニス',
        description: '恵比寿にある銃砲店です',
      },
      {
        href: 'http://www.ginzagun.com/',
        image: '/images/links/ginzagun.com.png',
        title: '銀座鉄砲店',
        description: '東銀座にある銃砲店です',
      },
      {
        href: 'http://www.kunitomogs.co.jp/index.php',
        image: '/images/links/kunitomogs.co.jp.png',
        title: '国友銃砲火薬店',
        description: '京都市にある火薬店です',
      },
    ],
  },
];

export default function LinksPage() {
  return (
    <LiquidGlassBackground>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">リンクのページ</h1>
      <p className="mt-2 text-slate-800">関連団体・射撃場・銃砲店へのリンク集です。</p>

      <div className="mt-6">
        <LiquidGlassNav label="リンクの分類" items={groups.map(({ id, title }) => ({ id, title }))} />
      </div>

      <div className="mt-6 space-y-6">
        {groups.map((group) => (
          <LiquidGlassList key={group.id} id={group.id} title={group.title} links={group.links} />
        ))}
      </div>
    </LiquidGlassBackground>
  );
}
