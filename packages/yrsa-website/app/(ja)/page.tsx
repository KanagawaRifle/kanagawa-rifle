import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';
import { youngStarFinal } from '@/lib/young-star-final';

import heroImage from './_assets/hero.gif';
import rifleShootingImage from './_assets/rifle-shooting.jpg';
import { LazyGoogleCalendar } from './_components';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'ライフル射撃・射撃場なら横須賀市ライフル射撃協会【神奈川県】',
  description:
    '神奈川県横須賀市のライフル射撃団体。くりはま花の国エアライフル射撃場で射撃体験・競技会を開催。初心者向け射撃教室あり。エアライフル・ビームライフルの練習が可能。',
  keywords: [
    'ライフル射撃',
    '射撃',
    '射撃場',
    '神奈川県',
    '横須賀市',
    'エアライフル',
    'ビームライフル',
    '射撃体験',
    '射撃教室',
    'くりはま花の国',
    '横須賀市ライフル射撃協会',
    '月例会',
    '競技会',
  ],
  alternates: pageAlternates('/'),
  openGraph: {
    title: 'ライフル射撃・射撃場なら横須賀市ライフル射撃協会',
    description: '神奈川県横須賀市のライフル射撃団体。射撃体験・競技会開催中。初心者歓迎。',
    images: [
      {
        url: getOpengraphImageUrl({
          title: '横須賀市ライフル射撃協会',
          subtitle: '神奈川県の射撃団体',
          theme: 'default',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    title: 'ライフル射撃・射撃場なら横須賀市ライフル射撃協会【神奈川県】',
    description: '神奈川県のライフル射撃・射撃場なら横須賀市ライフル射撃協会へ。射撃体験・競技会開催中。',
    images: ['/images/og-cover.jpg'],
  },
};

/** 当時の素材サイトにあった、文字だけで作る飾り罫 */
const decorativeLine = '☆.。.:*・゜゜・*:.。.☆.。.:*・゜゜・*:.。.☆';

/** アクセスカウンターに出す数。実際には数えない飾りなので、創立の年にちなんだ数にしてある */
const counterDigits = '001957';

export default function HomePage() {
  return (
    <div
      className="min-h-screen"
      style={{
        background: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%239C92AC' fill-opacity='0.15'%3E%3Cpath d='M0 0h20v20H0zM20 20h20v20H20z'/%3E%3C/g%3E%3C/svg%3E"), linear-gradient(to bottom, #ffccff, #ccffff)`,
      }}
    >
      {/* キラキラの飾り罫（当時のライン素材の文字版） */}
      <p className="py-2 text-center text-pink-500" aria-hidden="true">
        {decorativeLine}
      </p>

      {/* メインコンテナ */}
      <div className="mx-auto max-w-4xl p-4">
        {/* ウェルカムヘッダー */}
        <div className="mb-6 border-4 border-double border-purple-600 bg-gradient-to-r from-pink-200 via-yellow-100 to-cyan-200 p-4 text-center shadow-lg">
          <h1
            className="mb-2 text-2xl font-bold text-purple-800 md:text-3xl"
            style={{ fontFamily: 'Comic Sans MS, cursive' }}
          >
            神奈川県のライフル射撃・射撃場
          </h1>
          <p className="text-xl text-pink-600" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
            ★☆★ 横須賀市ライフル射撃協会へようこそ ★☆★
          </p>
          <p className="mt-2 text-sm text-purple-700">神奈川県横須賀市のくりはま花の国エアライフル射撃場を拠点に活動</p>
          <p className="mt-2 text-pink-500" aria-hidden="true">
            ﾟ+｡:.ﾟヽ(*´∀`)ﾉﾟ.:｡+ﾟ
          </p>
        </div>

        {/* Hero Banner */}
        <div className="mb-6 border-4 border-blue-400 bg-white p-2">
          {/*
            GIF（700KB）と同じ20コマ・0.1秒ずつの AVIF（public/images/top、2026-12-05 に hero.gif から作成）を先に出す。
            対応しないブラウザは GIF を表示する。最初の画面に入るので遅延読み込みせず優先して取得する
          */}
          <picture>
            <source
              type="image/avif"
              srcSet="/images/top/hero-640.avif 640w, /images/top/hero-1280.avif 1280w"
              sizes="(min-width: 896px) 840px, calc(100vw - 56px)"
            />
            <Image
              src={heroImage}
              className="mx-auto h-auto w-full"
              alt="神奈川県横須賀市のライフル射撃協会 - くりはま花の国エアライフル射撃場で活動"
              loading="eager"
              fetchPriority="high"
            />
          </picture>
        </div>

        {/* 2カラムレイアウト */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* 左カラム */}
          <div className="space-y-4">
            {/* メールアドレス変更のお知らせ */}
            <section className="border-4 border-red-500 bg-yellow-50 shadow-lg">
              <h2
                className="bg-gradient-to-r from-red-500 to-pink-500 px-3 py-2 text-center font-bold text-white"
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                ★重要★ メールアドレス変更のお知らせ
              </h2>
              <div className="p-4 text-center text-sm">
                <p className="font-bold">横須賀市ライフル射撃協会のメールアドレスを変更しました。</p>
                <dl className="mx-auto mt-3 inline-grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-left">
                  <dt className="font-bold">旧：</dt>
                  <dd>yokosukarifle@yahoo.co.jp</dd>
                  <dt className="font-bold text-red-700">新：</dt>
                  <dd>
                    <a
                      href="mailto:yokosukarifle@gmail.com"
                      className="font-bold text-blue-600 underline hover:text-red-600"
                    >
                      yokosukarifle@gmail.com
                    </a>
                  </dd>
                </dl>
                <p className="mt-3">今後のお問い合わせは、新しいメールアドレスへお願いいたします。</p>
              </div>
            </section>

            {/* ヤングスターファイナルの参加者募集（日程・リンクは lib/young-star-final.ts） */}
            <section className="border-4 border-orange-400 bg-orange-50">
              <h2
                className="bg-gradient-to-r from-orange-400 to-red-500 px-3 py-1 font-bold text-white"
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                ☆【参加者募集】ヤングスターファイナル
              </h2>
              <div className="p-3 text-sm">
                <p className="font-bold">{youngStarFinal.name}（G3）</p>
                <dl className="mt-2">
                  <dt className="font-bold">期日：</dt>
                  <dd className="ml-4">{youngStarFinal.dates}</dd>
                  <dd className="ml-4 font-bold text-red-700">※{youngStarFinal.previousDates}から変更になりました</dd>
                </dl>
                <dl className="mt-2">
                  <dt className="font-bold">会場：</dt>
                  <dd className="ml-4">{youngStarFinal.venue}</dd>
                </dl>
                <dl className="mt-2">
                  <dt className="font-bold">対象：</dt>
                  <dd className="ml-4">{youngStarFinal.target}</dd>
                </dl>
                <dl className="mt-2">
                  <dt className="font-bold">申込締切：</dt>
                  <dd className="ml-4">{youngStarFinal.deadline}</dd>
                </dl>
                <ul className="mt-2 list-inside list-disc">
                  <li>
                    <a
                      href={youngStarFinal.details}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline hover:text-red-600"
                    >
                      要項（PDF）<span className="sr-only">（新しいタブで開きます）</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={youngStarFinal.form}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline hover:text-red-600"
                    >
                      申込フォーム<span className="sr-only">（新しいタブで開きます）</span>
                    </a>
                  </li>
                  <li>
                    <Link href="/competitions/young-star-final" className="text-blue-600 underline hover:text-red-600">
                      大会のご案内・大会参加申込書
                    </Link>
                  </li>
                </ul>
              </div>
            </section>

            {/* 講習会のお知らせ */}
            <section className="border-4 border-green-400 bg-green-50">
              <h2
                className="bg-gradient-to-r from-green-400 to-green-600 px-3 py-1 font-bold text-white"
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                ☆射撃講習会のお知らせ
              </h2>
              <div className="p-3 text-sm">
                <p>
                  <strong className="underline">月例会参加者限定</strong>
                  で、下記の講習会を毎月開催しております（受講料3,000円）。
                </p>
                <p className="mt-1">
                  受講を希望される方は、月例会のお申込みと併せて開催日の<strong>1週間前まで</strong>にお申込ください。
                </p>
                <ul className="mt-2 list-inside list-disc">
                  <li>インテグリティ講習会</li>
                  <li>ライフル射撃に関する講習会</li>
                </ul>
              </div>
            </section>

            {/* 射撃教室 */}
            <section className="border-4 border-pink-400 bg-pink-50">
              <h2
                className="bg-gradient-to-r from-pink-400 to-pink-600 px-3 py-1 font-bold text-white"
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                ☆【募集中】ライフル射撃教室
              </h2>
              <div className="p-3 text-sm">
                <p className="font-bold">初心者から丁寧に教えます♪</p>
                <p className="mt-2 font-bold">毎週火曜日・木曜日1時間程度 (17:00～20:00の間)</p>
                <dl className="mt-2">
                  <dt className="font-bold">対象：</dt>
                  <dd className="ml-4">小学4年生～中学3年生</dd>
                </dl>
                <dl className="mt-2">
                  <dt className="font-bold">お問い合わせ：</dt>
                  <dd className="ml-4">
                    Ｅメール：
                    <a href="mailto:yokosukarifle@gmail.com" className="text-blue-600 underline hover:text-red-600">
                      yokosukarifle@gmail.com
                    </a>
                  </dd>
                  <dd className="ml-4">電話：046-833-6990</dd>
                </dl>
                <dl className="mt-2">
                  <dt className="font-bold">その他：</dt>
                  <dd className="ml-4">
                    横須賀市在住・在学の小学5年生～中学1年生の方は補助が出ますので別途お問い合わせください。
                  </dd>
                </dl>
              </div>
            </section>

            {/* 工事中バナー */}
            <div className="flex items-center justify-center gap-2 border-2 border-yellow-600 bg-yellow-200 p-2">
              <span
                className={`font-bold text-yellow-800 ${styles.blink}`}
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                ＊サイトリニューアル中＊
              </span>
            </div>
          </div>

          {/* 右カラム */}
          <div className="space-y-4">
            {/* 射撃場リンク */}
            <section className="border-4 border-cyan-400 bg-cyan-50 hover:bg-yellow-50">
              <Link href="/shooting-range" className="block">
                <h2
                  className="bg-gradient-to-r from-cyan-400 to-cyan-600 px-3 py-1 font-bold text-white"
                  style={{ fontFamily: 'Comic Sans MS, cursive' }}
                >
                  ☆神奈川県の射撃場案内
                </h2>
                <div className="p-2">
                  <Image
                    src={rifleShootingImage}
                    alt="神奈川県横須賀市の射撃場 - くりはま花の国エアライフル射撃場"
                    sizes="(max-width: 768px) 280px, 300px"
                    className="mx-auto border-2 border-white shadow"
                  />
                  <p className="mt-2 text-center text-sm">↑ ここをクリックすると射撃場のご案内へ飛びます</p>
                </div>
              </Link>
            </section>

            {/* カレンダー */}
            <section className="border-4 border-lime-400 bg-lime-50">
              <h2
                className="bg-gradient-to-r from-lime-400 to-lime-600 px-3 py-1 font-bold text-white"
                style={{ fontFamily: 'Comic Sans MS, cursive' }}
              >
                ☆射撃場・競技会予定表
              </h2>
              <div className="bg-white p-2">
                <LazyGoogleCalendar />
              </div>
            </section>
          </div>
        </div>

        {/* フッター */}
        <div className="mt-8 border-t-4 border-double border-purple-400 pt-4 text-center">
          <p className="mb-2 text-pink-500" aria-hidden="true">
            {decorativeLine}
          </p>
          <p style={{ fontFamily: 'Comic Sans MS, cursive' }} className="text-purple-700">
            ～ご意見・ご感想お待ちしています～
          </p>
          <p className="mt-1 text-sm">
            Mail：
            <a href="mailto:yokosukarifle@gmail.com" className="text-blue-600 underline hover:text-red-600">
              yokosukarifle@gmail.com
            </a>
          </p>
          <p className="mt-2 text-xs text-gray-600">Since 1957 / Last Update: 2026.11.07</p>
          {/* アクセスカウンター（飾り。数は数えていないので読み上げない） */}
          <p
            className="mt-2 inline-flex items-center gap-1 border border-gray-400 bg-white px-3 py-1 text-xs"
            aria-hidden="true"
          >
            あなたは
            <span className="inline-flex gap-px border border-gray-500 bg-black p-px">
              {counterDigits.split('').map((digit, index) => (
                <span key={index} className="bg-gray-900 px-0.5 font-mono font-bold text-lime-400">
                  {digit}
                </span>
              ))}
            </span>
            人目の訪問者です！
          </p>
          <p className="mt-4 text-pink-400" aria-hidden="true">
            ✿❀✿❀✿
          </p>
        </div>
      </div>
    </div>
  );
}
