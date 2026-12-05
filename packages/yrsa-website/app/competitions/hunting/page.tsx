import type { Metadata } from 'next';

import { EventSchema } from '@/components';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: '狩猟銃射撃大会',
  description:
    '狩猟銃射撃大会の情報ページ。空気銃狩猟の安全思想の啓発と銃の安全な取り扱いの習熟と、射撃技術の向上を目的としています。',
  alternates: pageAlternates('/competitions/hunting'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '狩猟銃射撃大会',
          subtitle: '大会要項・競技規則',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function HuntingPage() {
  return (
    <>
      {/* 構造化データ */}
      <EventSchema
        name="狩猟銃射撃大会"
        description="空気銃狩猟の安全思想の啓発と銃の安全な取り扱いの習熟、射撃技術の向上を目的とした大会。"
        eventSchedule={{
          repeatFrequency: 'Yearly',
        }}
        location={{
          name: 'くりはま花の国エアライフル射撃場',
          address: '神奈川県横須賀市',
        }}
        url="https://yokosuka.kanagawa-rifle.org/competitions/hunting"
      />

      <div className="w95-desktop">
        <Win95Window
          title="狩猟銃射撃大会 - 横須賀市ライフル射撃協会"
          closeHref="/competitions"
          closeLabel="競技会の一覧へ戻る"
          status={['10m 狩猟銃射撃競技', '横須賀市ライフル射撃協会']}
          className="mx-auto max-w-4xl"
        >
          <Win95Toolbar
            backHref="/competitions"
            breadcrumb={{ items: [{ name: '競技会', href: '/competitions' }], current: '狩猟銃射撃大会' }}
          />

          <div className="w95-field text-center">
            <h1 className="text-xl font-bold">狩猟銃大会</h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <Win95Button href="/competitions/hunting/results">大会結果</Win95Button>
          </div>

          <section className="w95-group">
            <h2 className="w95-group-title">競技規則</h2>
            <ScrollRegion label="競技規則" className="w95-field w95-flush overflow-x-auto">
              <table className="w95-table">
                <tbody>
                  <tr>
                    <th scope="row" className="w-28 text-left">
                      目的
                    </th>
                    <td>空気銃狩猟の安全思想の啓発と銃の安全な取り扱いの習熟と、射撃技術の向上を目的とする。</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      資格
                    </th>
                    <td>横須賀市ライフル射撃協会会員であること。</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      空気銃の種類
                    </th>
                    <td>
                      口径6.5mm以下の空気(ガス)銃で、銃刀法に適合するものであればその形式は問わないが、競技用銃の使用はできない。但し、フィールド競技用銃は認める。
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      服装
                    </th>
                    <td>
                      射撃にふさわしい服装なら良い。但し、狩猟を前提とするので射撃コート及び射撃グローブは使用できない。手の保護・銃の保護のための手袋は使用できる。
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      照準装置
                    </th>
                    <td>特に規定しない。ライフルスコープの使用も可。</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      引き金の重さ
                    </th>
                    <td>特に規定しない。</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      銃床
                    </th>
                    <td>特に規定しない。</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      スリング
                    </th>
                    <td>
                      銃を背負うことを主な目的にした「猟用スリング」の使用は認める。「競技用スリング」は認めない。
                    </td>
                  </tr>
                </tbody>
              </table>
            </ScrollRegion>
          </section>

          <section className="w95-group">
            <h2 className="w95-group-title">狩猟用空気銃射撃競技会の種類</h2>
            <div className="space-y-2">
              <p>期内奇数月の最初の水曜(射場が休みの時は次の日)〜翌日曜の間、時間は射場営業時間内。</p>
              <p>
                エントリー料は横ラ会員 600円とし、追加一姿勢 200円とする。
                <br />
                フリー参加は 750円とし、追加一姿勢 250円とする。
              </p>
              <p>当日内であれば各姿勢にそれぞれ何回でも再挑戦できることとする。</p>
              <p>
                期間内の再挑戦は、全ての姿勢について行わなければならない。
                <br />
                銃を替えての挑戦も認めるが、全ての姿勢について行うこと。
              </p>
            </div>
          </section>

          <section className="w95-group flex flex-col gap-2">
            <h2 className="w95-group-title">姿勢と採点方法</h2>
            <ScrollRegion label="姿勢と採点方法" className="w95-field w95-flush overflow-x-auto">
              <table className="w95-table text-xs">
                <thead>
                  <tr>
                    <th>
                      <span className="sr-only">番号</span>
                    </th>
                    <th>姿勢</th>
                    <th>説明</th>
                    <th>採点</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="text-center font-bold">1</td>
                    <td className="text-center font-bold">依託</td>
                    <td>
                      銃の引き金より前方の一箇所を銃以外の器具に依託し、それ以外の部分は身体だけで保持した状態で射撃する。両肘を射撃机もしくは標的交換機スイッチボックス及び台についてよい。依託器具に関しては、ライフルレスト、バイポット及びこれに類似する器具を使ってよい。
                    </td>
                    <td>10点圏を3点、9点圏を2点、8点圏を1点と読み替え、30点満点。1圏的1発打ち込み。</td>
                  </tr>
                  <tr>
                    <td className="text-center font-bold">2</td>
                    <td className="text-center font-bold">肘射</td>
                    <td>片肘を射撃台に乗せて銃を保持し、射撃する。反対側の肘、腕は射撃机ほかに触ってはならない。</td>
                    <td>9点圏を3点、7点圏を2点、5点圏を1点と読み替え、30点満点。1圏的2発打ち込み。</td>
                  </tr>
                  <tr>
                    <td className="text-center font-bold">3</td>
                    <td className="text-center font-bold">立射</td>
                    <td>
                      引き金を引かない側の上腕部が体側に接した状態にしてはならない。いわゆる、「オフハンド」の姿勢でなければならない。
                    </td>
                    <td>8点〜10点圏を3点、6点〜7点圏を2点、4点〜5点圏を1点と読み替え、30点満点。1圏的2発打ち込み。</td>
                  </tr>
                </tbody>
              </table>
            </ScrollRegion>
            <p className="text-center font-bold">合計90点満点にて競われる。</p>
          </section>

          <section className="w95-group">
            <h2 className="w95-group-title">標的</h2>
            <p>10mエア・ライフル用紙製標的（9号・9号G）及びこれを加工したものを使用する。</p>
          </section>

          <section className="w95-group">
            <h2 className="w95-group-title">表彰</h2>
            <p>
              期内6回の競技会で、最高点を出した人を優勝とし金メダルを、2位は銀メダル、3位は銅メダルを贈る。又はメダルを他の賞品に変える場合もある。尚全大会出場者には皆勤賞を贈る場合もある。
            </p>
          </section>
        </Win95Window>
      </div>
    </>
  );
}
