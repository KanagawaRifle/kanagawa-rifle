import type { Metadata } from 'next';
import Image from 'next/image';

import { EventSchema } from '@/components';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconMonthlyImage from '../_assets/icon-monthly.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: '月例会（G4）',
  description: '月例会（G4）の大会要項。くりはま花の国エアライフル射撃場にて毎月開催。',
  alternates: pageAlternates('/competitions/monthly'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '月例会（G4）',
          subtitle: '大会要項',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function MonthlyCompetitionPage() {
  return (
    <>
      {/* 構造化データ */}
      <EventSchema
        name="月例会（G4）/ 山梨県・千葉県・神奈川県・横須賀市対抗戦"
        description="くりはま花の国エアライフル射撃場にて毎月開催される射撃大会。AR、AP、BR、BP、HR種目で競います。"
        eventSchedule={{
          repeatFrequency: 'Monthly',
          byDay: 'Saturday',
          startTime: '09:00',
          endTime: '19:00',
        }}
        location={{
          name: 'くりはま花の国エアライフル射撃場',
          address: '神奈川県横須賀市',
        }}
        url="https://yokosuka.kanagawa-rifle.org/competitions/monthly"
        offers={[
          { price: 3500, name: '一般（AR/AP/HR種目）' },
          { price: 3000, name: '協会会員（AR/AP/HR種目）' },
          { price: 2000, name: '高校生以下（BR/BP種目）' },
        ]}
      />

      <div className="w95-desktop">
        <Win95Window
          title="月例会（G4） - 横須賀市ライフル射撃協会"
          closeHref="/competitions"
          closeLabel="競技会の一覧へ戻る"
          status={['月例会（G4）要項', '横須賀市ライフル射撃協会']}
          className="mx-auto max-w-4xl"
        >
          <Win95Toolbar
            backHref="/competitions"
            breadcrumb={{ items: [{ name: '競技会', href: '/competitions' }], current: '月例会（G4）' }}
          />

          <div className="w95-field flex justify-center">
            <Image src={iconMonthlyImage} alt="月例会" />
          </div>

          <div className="flex flex-wrap gap-2">
            <Win95Button href="https://forms.gle/PMy9ES3DSEY1Yuso6" variant="primary" external>
              申込フォーム
            </Win95Button>
            <Win95Button
              href="https://docs.google.com/spreadsheets/d/e/2PACX-1vS5ieJThK2GHfOjQS6aTpQzBDDbZ1u6FEGSakUCDr2pd1AUvfOTh_sLfKdaypOb_QcVpwdkQG97GHgo/pubhtml"
              external
            >
              参加者名簿
            </Win95Button>
            <Win95Button href="/competitions/monthly/results">大会結果</Win95Button>
          </div>

          <ScrollRegion label="月例会の要項" className="w95-field w95-flush overflow-x-auto">
            <table className="w95-table">
              <tbody>
                <tr>
                  <th id="monthly-apply" scope="row" className="w-1/4 text-left">
                    お申込
                  </th>
                  <td headers="monthly-apply" colSpan={2}>
                    <p>
                      電話、FAX、Eメール、またはお申込フォームにて開催日の3日前までに横須賀市ライフル射撃協会までお申込ください。
                    </p>
                    <p className="mt-1 font-bold">電話・FAX：046-833-6990</p>
                    <p className="font-bold">Eメール：yokosukarifle@gmail.com</p>
                  </td>
                </tr>
                <tr>
                  <th id="monthly-name" scope="row" className="text-left">
                    大会名
                  </th>
                  <td headers="monthly-name" colSpan={2}>
                    《G4》月例会／山梨県・千葉県・神奈川県・横須賀市対抗戦
                  </td>
                </tr>
                <tr>
                  <th id="monthly-venue" scope="row" className="text-left">
                    会場
                  </th>
                  <td headers="monthly-venue" colSpan={2}>
                    くりはま花の国エアライフル射撃場 (神奈川県横須賀市)
                  </td>
                </tr>
                <tr>
                  <th id="monthly-date" scope="row" className="text-left">
                    期日
                  </th>
                  <td headers="monthly-date" colSpan={2}>
                    毎月第4土曜日
                    <br />
                    <span className="text-xs">※第4ではない場合もありますので詳細は予定表をご確認ください。</span>
                  </td>
                </tr>
                <tr>
                  <th id="monthly-targets" scope="row" className="text-left">
                    使用標的
                  </th>
                  <td headers="monthly-targets" colSpan={2}>
                    BR・BP公認標的装置（興東電子社製）
                    <br />
                    公認電子標的（Meyton社製）
                  </td>
                </tr>
                <tr>
                  <th id="monthly-eligibility" scope="row" className="text-left">
                    参加資格
                  </th>
                  <td headers="monthly-eligibility" colSpan={2}>
                    特になし
                  </td>
                </tr>
                <tr>
                  <th id="monthly-events" scope="row" className="text-left" rowSpan={5}>
                    種目
                    <br />
                    10m競技
                  </th>
                  <td headers="monthly-events" colSpan={2}>
                    AR 60S M/W/MJ/WJ
                  </td>
                </tr>
                <tr>
                  <td headers="monthly-events" colSpan={2}>
                    AP 60 M/W/MJ/WJ
                  </td>
                </tr>
                <tr>
                  <td headers="monthly-events" colSpan={2}>
                    BR 60S M/W/MJ/WJ
                  </td>
                </tr>
                <tr>
                  <td headers="monthly-events" colSpan={2}>
                    BP 60 M/W/MJ/WJ
                  </td>
                </tr>
                <tr>
                  <td headers="monthly-events" colSpan={2}>
                    HR 40
                  </td>
                </tr>
                <tr>
                  <th id="monthly-squads" scope="row" className="text-left" rowSpan={5}>
                    射群
                  </th>
                  <td headers="monthly-squads">第1射群</td>
                  <td headers="monthly-squads">9:00～ (8:35射座入り)</td>
                </tr>
                <tr>
                  <td headers="monthly-squads">第2射群</td>
                  <td headers="monthly-squads">11:00～ (10:35射座入り)</td>
                </tr>
                <tr>
                  <td headers="monthly-squads">第3射群</td>
                  <td headers="monthly-squads">13:00～ (12:35射座入り)</td>
                </tr>
                <tr>
                  <td headers="monthly-squads">第4射群</td>
                  <td headers="monthly-squads">15:00～ (14:35射座入り)</td>
                </tr>
                <tr>
                  <td headers="monthly-squads">第5射群</td>
                  <td headers="monthly-squads">17:00～ (16:35射座入り)</td>
                </tr>
                <tr>
                  <th id="monthly-fees" scope="row" className="text-left" rowSpan={4}>
                    参加料
                  </th>
                  <td headers="monthly-fees" rowSpan={2}>
                    AR/AP/HR 種目
                  </td>
                  <td headers="monthly-fees">一般　3,500円</td>
                </tr>
                <tr>
                  <td headers="monthly-fees">
                    <span className="text-xs">
                      山梨県・千葉県・横須賀市
                      <br />
                      ライフル射撃協会会員
                    </span>
                    　3,000円
                  </td>
                </tr>
                <tr>
                  <td headers="monthly-fees" rowSpan={2}>
                    BR/BP 種目
                  </td>
                  <td headers="monthly-fees">一般　AR/AP種目と同様</td>
                </tr>
                <tr>
                  <td headers="monthly-fees">高校生以下　2,000円 (会員: 1,500円)</td>
                </tr>
                <tr>
                  <th id="monthly-other" scope="row" className="text-left">
                    その他
                  </th>
                  <td headers="monthly-other" colSpan={2}>
                    <ul className="list-inside list-disc">
                      <li>出場者多数の場合は随時射群を増やします。</li>
                      <li>段級受験者は受験料・登録料が必要です。競技が始まるまでに受付にてお申込ください。</li>
                      <li>参加料・受験料・登録料は当日お支払いください。</li>
                      <li>銃の所持許可証・会員証・射手手帳を携帯してください。</li>
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>
          </ScrollRegion>
        </Win95Window>
      </div>
    </>
  );
}
