import type { Metadata } from 'next';
import Image from 'next/image';

import { EventSchema } from '@/components';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconShootingClassImage from '../_assets/icon-shooting-class.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: 'ライフル射撃教室',
  description: 'ライフル射撃教室・キッズ大会のご案内。中学2年生まで参加可能。',
  alternates: pageAlternates('/competitions/rifle-shooting-class'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: 'ライフル射撃教室',
          subtitle: 'キッズ大会のご案内',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function RifleShootingClassPage() {
  return (
    <>
      {/* 構造化データ */}
      <EventSchema
        name="ライフル射撃教室・キッズ大会"
        description="ビームライフル射撃は年齢制限や男女問わず体験可能。キッズ大会は中学2年生まで出場資格あり。"
        eventSchedule={{
          repeatFrequency: 'Monthly',
          byDay: 'Saturday',
        }}
        location={{
          name: 'くりはま花の国エアライフル射撃場',
          address: '神奈川県横須賀市',
        }}
        url="https://yokosuka.kanagawa-rifle.org/competitions/rifle-shooting-class"
      />

      <div className="w95-desktop">
        <Win95Window
          title="ライフル射撃教室 - 横須賀市ライフル射撃協会"
          closeHref="/competitions"
          closeLabel="競技会の一覧へ戻る"
          status={['ライフル射撃教室', '横須賀市ライフル射撃協会']}
          className="mx-auto max-w-4xl"
        >
          <Win95Toolbar
            backHref="/competitions"
            breadcrumb={{ items: [{ name: '競技会', href: '/competitions' }], current: 'ライフル射撃教室' }}
          />

          <div className="w95-field flex justify-center">
            <Image src={iconShootingClassImage} alt="ライフル射撃教室" />
          </div>

          <div className="flex flex-wrap gap-2">
            <Win95Button href="/competitions/rifle-shooting-class/results">大会結果</Win95Button>
          </div>

          <p className="text-center text-lg font-bold">国体選手・オリンピック選手を目指しましょう!!</p>

          <div className="w95-field space-y-3 leading-relaxed">
            <p>ビームライフル射撃は、年齢制限や男女問わず、どなたでも体験できます。</p>
            <p>
              「キッズ大会」は中学2年生まで出場資格があります。
              練習はいつでも出来ますので、どうぞ射撃場へいらしてみてください。
            </p>
            <div>
              <p className="font-bold">※ビームライフルはお貸ししますので、お気軽にご参加ください。</p>
              <p className="font-bold">※市外、県外の方も参加できます。</p>
            </div>
          </div>

          <section className="w95-group">
            <h2 className="w95-group-title">キッズライフル射撃競技会について</h2>
            <ScrollRegion label="キッズライフル射撃競技会について" className="w95-field w95-flush overflow-x-auto">
              <table className="w95-table">
                <tbody>
                  <tr>
                    <th scope="row" className="w-1/4 text-left">
                      目的
                    </th>
                    <td>射撃競技の裾野拡大を図るとともに、未来のオリンピックメダリストを発掘する。</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      主催
                    </th>
                    <td>横須賀市ライフル射撃協会</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      対象
                    </th>
                    <td>ライフル射撃に興味のある中学2年生まで</td>
                  </tr>
                  <tr>
                    <th scope="row" className="text-left">
                      会場
                    </th>
                    <td>くりはま花の国エアライフル射撃場</td>
                  </tr>
                </tbody>
              </table>
            </ScrollRegion>
          </section>

          <section className="w95-group">
            <h2 className="w95-group-title">お問い合わせ・お申し込み</h2>
            <div className="w95-field">
              <p className="font-bold">くりはま花の国射撃場</p>
              <p className="mt-1 font-bold">TEL／FAX：046-833-6990</p>
              <p className="font-bold">
                メール：<a href="mailto:yokosukarifle@gmail.com">yokosukarifle@gmail.com</a>
              </p>
            </div>
          </section>
        </Win95Window>
      </div>
    </>
  );
}
