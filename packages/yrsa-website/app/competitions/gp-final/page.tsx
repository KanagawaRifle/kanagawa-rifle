import type { Metadata } from 'next';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: 'GPファイナル',
  description: 'グランプリファイナルの情報ページ。年間の月例会成績上位者によるファイナル形式の大会です。',
  alternates: pageAlternates('/competitions/gp-final'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: 'GPファイナル',
          subtitle: '月例会成績上位者によるファイナル',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function GPFinalPage() {
  return (
    <div className="w95-desktop">
      <Win95Window
        title="GPファイナル - 横須賀市ライフル射撃協会"
        closeHref="/competitions"
        closeLabel="競技会の一覧へ戻る"
        status={['10m エアライフル競技 ファイナル形式', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions" />

        <div className="w95-field text-center">
          <h1 className="text-xl font-bold">グランプリファイナル</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Win95Button href="/competitions/gp-final/results">大会結果</Win95Button>
        </div>

        <section className="w95-group">
          <h2 className="w95-group-title">ファイナル参加資格について</h2>
          <ul className="list-inside list-disc space-y-1">
            <li>本年度定例会12回のうち4回以上の参加であること</li>
            <li>参加ポイントとして一回の参加につき3ポイントつく</li>
          </ul>
        </section>

        <section className="w95-group">
          <h2 className="w95-group-title">大会概要</h2>
          <ScrollRegion label="大会概要" className="w95-field w95-flush overflow-x-auto">
            <table className="w95-table">
              <tbody>
                <tr>
                  <th scope="row" className="w-28 text-left">
                    大会名
                  </th>
                  <td>グランプリファイナル</td>
                </tr>
                <tr>
                  <th scope="row" className="text-left">
                    主催
                  </th>
                  <td>横須賀市ライフル射撃協会</td>
                </tr>
                <tr>
                  <th scope="row" className="text-left">
                    会場
                  </th>
                  <td>くりはま花の国エアライフル射撃場（神奈川県横須賀市）</td>
                </tr>
                <tr>
                  <th scope="row" className="text-left">
                    競技方法
                  </th>
                  <td>現行ルールによるファイナル形式で行う</td>
                </tr>
                <tr>
                  <th scope="row" className="text-left">
                    使用標的
                  </th>
                  <td>公認電子標的（Meyton社製）</td>
                </tr>
              </tbody>
            </table>
          </ScrollRegion>
        </section>

        <section className="w95-group">
          <h2 className="w95-group-title">参加資格</h2>
          <ol className="list-inside list-decimal space-y-2">
            <li>本年度山梨県・千葉県・横須賀市対抗ライフル射撃競技会に出場し、各月のチャンピオンになった選手</li>
            <li>
              上記該当者が各種目8名未満、または8名以上になった場合は、以下に定める方法により出場選手を決定する：
              <ul className="mt-2 ml-6 list-disc space-y-1">
                <li>各月の1位から順にポイントを付し、年間のポイント合計が上位の者から選出する</li>
                <li>ポイントは1位8点、2位7点、3位6点、4位5点、5位4点、6位3点、7位2点、8位1点、9位以下0点とする</li>
              </ul>
            </li>
          </ol>
        </section>

        <section className="w95-group">
          <h2 className="w95-group-title">申込方法</h2>
          <p>出場権獲得者には大会実行委員会から直接ご連絡いたします。</p>
        </section>
      </Win95Window>
    </div>
  );
}
