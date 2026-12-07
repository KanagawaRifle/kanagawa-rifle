import type { Metadata } from 'next';
import Image from 'next/image';

import { EventSchema } from '@/components';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconBigBoreImage from '../_assets/icon-big-bore.gif';
import { Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: '大口径大会',
  description: '大口径大会の情報ページ。センターファイアライフル競技について、射撃姿勢やルールを紹介しています。',
  alternates: pageAlternates('/competitions/big-bore'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '大口径大会',
          subtitle: 'CFライフル競技',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function BigBorePage() {
  return (
    <>
      {/* 構造化データ */}
      <EventSchema
        name="大口径射撃大会"
        description="埼玉県長瀞総合射撃場/千葉県射撃場で開催。センターファイアライフル競技。年4〜5回開催。"
        eventSchedule={{
          repeatFrequency: 'Yearly',
        }}
        location={{
          name: '長瀞総合射撃場',
          address: '埼玉県長瀞町',
        }}
        url="https://yokosuka.kanagawa-rifle.org/competitions/big-bore"
      />

      <div className="w95-desktop">
        <Win95Window
          title="大口径大会 - 横須賀市ライフル射撃協会"
          closeHref="/competitions"
          closeLabel="競技会の一覧へ戻る"
          status={['大口径ライフル競技', '横須賀市ライフル射撃協会']}
          className="mx-auto max-w-4xl"
        >
          <Win95Toolbar
            backHref="/competitions"
            breadcrumb={{ items: [{ name: '競技会', href: '/competitions' }], current: '大口径大会' }}
          />

          <div className="w95-field flex justify-center">
            <Image src={iconBigBoreImage} alt="大口径大会" />
          </div>

          <div className="flex flex-wrap gap-2">
            <Win95Button href="/competitions/big-bore/results">大会結果</Win95Button>
          </div>

          <div className="w95-field space-y-4 leading-relaxed">
            <p>
              射撃姿勢は委託以外ならOKです。狩猟の方は机に肘をついて撃ったり、
              競技のための練習に来ている方はプローンで撃っています。
            </p>

            <p>
              1枚の的に10発撃ち込みで40発または60発を撃って点数を競います。
              狩猟メインの方は40発、競技メインの方は60発が多いです。
            </p>

            <p>尚、競技日程は年間予定表をご覧ください。</p>
          </div>

          <section className="w95-group">
            <h2 className="w95-group-title">開催場所</h2>
            <p>長瀞総合射撃場/千葉県射撃場</p>
          </section>
        </Win95Window>
      </div>
    </>
  );
}
