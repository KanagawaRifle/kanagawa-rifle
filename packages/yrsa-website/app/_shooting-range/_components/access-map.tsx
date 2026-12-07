import Image from 'next/image';

import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';
import type { arrivalStops } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { inlineLink } from '../_lib/styles';

/**
 * 駐車場から受付までの案内図
 *
 * 下図は国土地理院の地理院タイル（淡色地図・ズーム18）を切り出した画像（public/images/shooting-range/access-map.png、410×870）。
 * 道路や通路は描き直さず、確かめた経路・曲がり角・目的地だけを SVG で上に重ねる。座標は下図の画素（0〜410, 0〜870）。
 * - 経路の線: OpenStreetMap の道路での徒歩ルート（第2駐車場 → 射撃場、約535m）。Google マップの徒歩ルート
 *   （北へ約350m → 左折して約120m、2026-12-06 に確認）と曲がる位置・距離が合う
 * - Ⓐ 第2駐車場: OpenStreetMap の「くりはま花の国 第二駐車場」。Ⓑ 曲がり角: 上の経路が左へ曲がる交差点
 * - ① 専用駐車場: 曲がり角からの道が施設へ入る所（国土地理院・Google の航空写真で車が並ぶ区画）
 * - ② 事務所: その道から施設の建物へ入る通路の先（Google マップの「アーチェリー場」の印のすぐ北）
 * - ③ 射撃場: Google マップに登録された射撃場の位置（shootingRange.geo）
 * ①〜③の位置は運営者に確かめた（2026-12-06）。印は建物の位置で、入口の位置ではない。作り方は README の「アクセスの案内図」にある。
 *
 * 文字は読み上げでは画像の代替テキストと本文の道順で伝えるので、重ねた SVG は読み上げない。
 * 図が画面に入ったら、経路の線を第2駐車場から事務所まで順に引く（data-range-motion="route"・data-route-draw。app/globals.css）。
 * 線の長さを 1 とみなし（pathLength）、破線の位置をずらして引く。地点の印は、線がその地点に届くころに出す（data-route-stop）。
 * 動かないとき（動きを減らす設定・JavaScript なし）は初めから引いてある。
 */
const WIDTH = 410;
const HEIGHT = 870;

/** 第2駐車場の中（駐車場の出口まで）。駐車場の中の通り方は決まっていないので点線にする */
const routeInsideLot =
  'M195.7 817.5 L189 803.8 L216.4 786.7 L235 775.3 L251.8 764.8 L279 747.9 L304.6 731.9 L326.7 719.1 L336.6 713.6';

/** 公園の外の道を北へ進み、曲がり角を左へ入って専用駐車場まで */
const routeOnRoad =
  'M336.6 713.6 L326.6 693.6 L320.2 666.6 L317.4 640.2 L317.8 616.9 L320 596.8 L328.2 565.8 L347.4 493.7 L378 360.4 L378.6 350.6 L379.7 330.1 L378.2 297.7 L372 270.3 L360.3 235.4 L343.5 209.4 L323.2 179.7 L298.2 151.2 L259.1 99.4 L244.2 81.8 L209.9 92.5 L163.6 77 L91.9 111.5';

/** 専用駐車場から事務所の方へ入る通路（誰もが通る区間） */
const routeToOffice = 'M91.9 111.5 L154.3 111';

interface Marker {
  x: number;
  y: number;
  /** 丸の中の文字 */
  label: string;
  /** 誰もが通る地点（①〜③）は塗りつぶし、満車のときだけ通る地点（Ⓐ・Ⓑ）は白抜き */
  main: boolean;
  /** 経路の線を引く動きで、この印を出す時（秒）。線がこの地点に届くころ（drawTiming から求めた値） */
  at: number;
}

const markers: Marker[] = [
  // ① は公園の外の道の終わり（0.45 + 1.3 秒）、② は通路の終わり、③ はその後
  { x: 74, y: 127, label: '1', main: true, at: 1.75 },
  { x: 154.3, y: 111, label: '2', main: true, at: 2 },
  { x: 181.3, y: 213.1, label: '3', main: true, at: 2.2 },
  { x: 195.7, y: 817.5, label: 'A', main: false, at: 0 },
  // Ⓑ は公園の外の道の 81% の所（0.45 + 1.3 × 0.81 秒）
  { x: 244.2, y: 81.8, label: 'B', main: false, at: 1.5 },
];

interface Label {
  x: number;
  y: number;
  lines: string[];
  anchor?: 'start' | 'middle' | 'end';
  /** 地名など、地点ではない補足の文字（細く灰色） */
  minor?: boolean;
  /** 地点の名前のとき、その地点（文字は本文の道順と同じ名前を行で分けたもの。テストで確かめる） */
  stop?: keyof typeof arrivalStops;
}

/**
 * 図の上の文字（言語ごと）。地点の名前は、本文の道順・図の下の印の一覧・代替テキストと同じ名前（rangeInfo の arrivalStops）にする
 * （図では「専用駐車場」「事務所（券売機）」、本文では「射撃場専用駐車場」「事務所の券売機」と、名前が少しずつ違っていた）
 * 英語の名前は日本語より長いので、図の幅（410px）に収まるよう行を分ける。位置は日本語と同じ。
 */
const labels: Record<Locale, Label[]> = {
  ja: [
    { x: 8, y: 160, lines: ['射撃場', '専用駐車場'], stop: 'parking' },
    { x: 172, y: 124, lines: ['事務所の', '券売機'], stop: 'office' },
    { x: 199, y: 172, lines: ['アーチェリー場'], minor: true },
    { x: 199, y: 219, lines: ['射撃場の受付'], stop: 'reception' },
    { x: 199, y: 237, lines: ['（エアライフル場）'], minor: true },
    { x: 214, y: 823, lines: [rangeInfo.ja.arrivalStops.overflow.name], stop: 'overflow' },
    { x: 262, y: 66, lines: ['曲がり角', 'ここを左へ'], stop: 'turn' },
    { x: 160, y: 62, lines: ['約120m'], anchor: 'middle', minor: true },
    { x: 334, y: 440, lines: ['公園の外の道を', '北へ約350m'], anchor: 'end', minor: true },
    { x: 40, y: 300, lines: ['くりはま花の国'], minor: true },
  ],
  en: [
    { x: 8, y: 160, lines: ['Range', 'parking lot'], stop: 'parking' },
    { x: 172, y: 124, lines: ['Ticket machine', '(office)'], stop: 'office' },
    { x: 199, y: 172, lines: ['Archery range'], minor: true },
    { x: 199, y: 219, lines: ['Range reception'], stop: 'reception' },
    { x: 199, y: 237, lines: ['(air rifle range)'], minor: true },
    { x: 214, y: 823, lines: [rangeInfo.en.arrivalStops.overflow.name], stop: 'overflow' },
    { x: 262, y: 66, lines: [rangeInfo.en.arrivalStops.turn.name, 'turn left here'], stop: 'turn' },
    { x: 160, y: 62, lines: ['about 120 m'], anchor: 'middle', minor: true },
    { x: 334, y: 440, lines: ['About 350 m north on', 'the road outside the park'], anchor: 'end', minor: true },
    { x: 40, y: 300, lines: ['Kurihama Flower Park'], minor: true },
  ],
};

/** 図の代替テキスト・印の一覧・方位・出典の文（言語ごと） */
const text = {
  ja: {
    alt: ({ parking, office, reception, overflow, turn }: Stops) =>
      `駐車場から射撃場の受付までの地図。${overflow.mark}${overflow.name}を出て公園の外の道を北へ約350m、` +
      `${turn.mark}${turn.name}を左へ約120mで${parking.mark}${parking.name}。その先の${office.mark}${office.name}、` +
      `アーチェリー場を抜けた${reception.mark}${reception.name}の順に並ぶ。`,
    notes: { buy: '利用券を買う', handIn: '利用券を渡す', full: '満車のとき' },
    note: (note: string) => `（${note}）`,
    legend: '図の印',
    north: '北',
    scale: '100m',
    mapCredit: '地理院タイル（国土地理院）に追記・経路 © OpenStreetMap contributors',
    source: '出典：',
    gsi: '国土地理院ウェブサイト（地理院タイル）',
    afterGsi: 'の淡色地図に、経路・番号・名称を追記して掲載。経路の線は',
    afterOsm: 'の道路データによる。',
    newTab: '（新しいタブで開きます）',
  },
  en: {
    alt: ({ parking, office, reception, overflow, turn }: Stops) =>
      `Map from the parking lots to the range reception. From ${overflow.mark} ${overflow.name}, walk about 350 m north ` +
      `on the road outside the park to ${turn.mark} ${turn.name}, then turn left and walk about 120 m to ` +
      `${parking.mark} ${parking.name}. Beyond it are ${office.mark} ${office.name} and, past the archery range, ` +
      `${reception.mark} ${reception.name}.`,
    notes: { buy: 'buy a ticket', handIn: 'hand in your ticket', full: 'if the lot is full' },
    note: (note: string) => ` (${note})`,
    legend: 'Map key',
    north: 'N',
    scale: '100 m',
    mapCredit: 'GSI Tiles (annotated) · Route © OpenStreetMap contributors',
    source: 'Source: ',
    gsi: 'Geospatial Information Authority of Japan website (GSI Tiles, Japanese)',
    afterGsi: ', pale map, with the route, numbers and names added. The route line uses road data from ',
    afterOsm: '.',
    newTab: ' (opens in a new tab)',
  },
} satisfies Record<Locale, unknown>;

type Stops = Record<keyof typeof arrivalStops, { mark: string; name: string }>;

/**
 * 経路の線を引く順と時間（秒）。線の長さにおおよそ合わせ、駐車場の中 → 公園の外の道 → 事務所への通路の順に続けて引く
 */
const drawTiming = {
  insideLot: { delay: 0, duration: 0.45 },
  onRoad: { delay: 0.45, duration: 1.3 },
  toOffice: { delay: 1.75, duration: 0.25 },
} as const;

/** 経路の線を引く動きの属性。長さを 1 とみなし、破線（1 の線と 2 の空き）の位置をずらして引く */
function drawProps(timing: { delay: number; duration: number }) {
  return {
    pathLength: 1,
    strokeDasharray: '1 2',
    'data-route-draw': '',
    style: { '--route-delay': `${timing.delay}s`, '--route-duration': `${timing.duration}s` } as React.CSSProperties,
  };
}

/** 100m の縮尺（ズーム18・北緯35.22度で 1 画素 約0.488m） */
const SCALE_100M = 205;

export function AccessMap({ locale, className }: { locale: Locale; className?: string }) {
  const t = text[locale];
  const stops = rangeInfo[locale].arrivalStops;
  const { parking, office, reception, overflow, turn } = stops;
  const alt = t.alt(stops);
  /** 図の下の印の一覧。誰もが通る①〜③を先に、満車のときだけ通るⒶ・Ⓑを後に並べる */
  const legend = [
    { stop: parking, note: '' },
    { stop: office, note: t.notes.buy },
    { stop: reception, note: t.notes.handIn },
    { stop: overflow, note: t.notes.full },
    { stop: turn, note: t.notes.full },
  ];
  return (
    <figure className={cn('max-w-[25.625rem]', className)}>
      {/* 画像と重ねた SVG は同じ縦横比の枠に置き、読み込む前から高さを取る */}
      <div
        className="relative border border-stone-300 bg-stone-100"
        style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
        data-range-motion="route"
      >
        {/* 重ねる SVG の座標と画素を合わせるため、枠いっぱいに縦横比を変えずに出す（このサイトの画像は最適化しない設定） */}
        <Image
          src="/images/shooting-range/access-map.png"
          alt={alt}
          width={WIDTH}
          height={HEIGHT}
          loading="lazy"
          className="absolute inset-0 h-full w-full"
        />
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="absolute inset-0 h-full w-full"
          fontFamily="inherit"
        >
          {/* 駐車場の中の点線は破線をずらして引けないので、太い線を引いていく覆い（mask）で見せる */}
          <mask id="range-access-route-lot" maskUnits="userSpaceOnUse" x={0} y={0} width={WIDTH} height={HEIGHT}>
            <path
              d={routeInsideLot}
              fill="none"
              stroke="#fff"
              strokeWidth={14}
              strokeLinecap="round"
              strokeLinejoin="round"
              {...drawProps(drawTiming.insideLot)}
            />
          </mask>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <g mask="url(#range-access-route-lot)">
              <path d={routeInsideLot} stroke="#fff" strokeWidth={9} />
              <path d={routeInsideLot} stroke="#005a40" strokeWidth={4} strokeDasharray="1 8" />
            </g>
            {/* 白い縁取りを先にすべて引き、緑の線をその上に重ねる（つなぎ目で縁取りが緑の線を覆わない） */}
            <path d={routeOnRoad} stroke="#fff" strokeWidth={10} {...drawProps(drawTiming.onRoad)} />
            <path d={routeToOffice} stroke="#fff" strokeWidth={10} {...drawProps(drawTiming.toOffice)} />
            <path d={routeOnRoad} stroke="#005a40" strokeWidth={5} {...drawProps(drawTiming.onRoad)} />
            <path d={routeToOffice} stroke="#005a40" strokeWidth={5} {...drawProps(drawTiming.toOffice)} />
          </g>

          <g fontSize={15} fontWeight={700} stroke="#fff" strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">
            {labels[locale].map((label) => (
              <text
                key={label.lines.join()}
                x={label.x}
                y={label.y}
                textAnchor={label.anchor ?? 'start'}
                fill={label.minor ? '#57534e' : '#1c1917'}
                fontSize={label.minor ? 13 : 15}
                fontWeight={label.minor ? 400 : 700}
              >
                {label.lines.map((line, index) => (
                  <tspan key={line} x={label.x} dy={index === 0 ? 0 : '1.2em'}>
                    {line}
                  </tspan>
                ))}
              </text>
            ))}
          </g>

          {markers.map((marker) => (
            <g
              key={marker.label}
              data-route-stop=""
              style={{ '--route-stop-at': `${marker.at}s` } as React.CSSProperties}
            >
              <circle
                cx={marker.x}
                cy={marker.y}
                r={12}
                fill={marker.main ? '#005a40' : '#fff'}
                stroke={marker.main ? '#fff' : '#005a40'}
                strokeWidth={2.5}
              />
              <text
                x={marker.x}
                y={marker.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={14}
                fontWeight={700}
                fill={marker.main ? '#fff' : '#005a40'}
              >
                {marker.label}
              </text>
            </g>
          ))}

          {/* 方位と縮尺 */}
          <g fill="#1c1917" fontSize={12}>
            <path d="M392 14 L399 32 L392 28 L385 32 Z" fill="#1c1917" />
            <text x={392} y={46} textAnchor="middle" stroke="#fff" strokeWidth={3} paintOrder="stroke">
              {t.north}
            </text>
            <rect x={10} y={612} width={SCALE_100M} height={5} fill="#fff" stroke="#1c1917" strokeWidth={1} />
            <rect x={10} y={612} width={SCALE_100M / 2} height={5} fill="#1c1917" />
            <text x={10} y={606} stroke="#fff" strokeWidth={3} paintOrder="stroke">
              0
            </text>
            <text x={10 + SCALE_100M} y={606} textAnchor="end" stroke="#fff" strokeWidth={3} paintOrder="stroke">
              {t.scale}
            </text>
          </g>

          {/* 地図の出典は、地図を見ている間いつも見えるよう、図の中にも書く（国土地理院の出典の記載の決まり） */}
          <g fontSize={10.5} fill="#44403c">
            <rect x={0} y={HEIGHT - 18} width={WIDTH} height={18} fill="#fff" opacity={0.85} />
            <text x={6} y={HEIGHT - 5}>
              {t.mapCredit}
            </text>
          </g>
        </svg>
      </div>
      {/*
        図の下に、印と地点の名前の一覧を置く（本文の道順と同じ名前。狭い画面では図が道順の後に来るので、図だけを見ても印が読める）。
        図の幅（410px まで）では2列にすると「利用券を／買う」のように句の途中で折り返したので、1列に並べる。
        続けて地図の出典を書く
      */}
      <figcaption className="mt-2 text-xs leading-relaxed text-stone-700">
        <ul aria-label={t.legend} className="mb-2 grid gap-y-0.5 text-sm text-stone-800" role="list">
          {legend.map(({ stop, note }) => (
            <li key={stop.mark}>
              <span className="font-bold">{stop.mark}</span> {stop.name}
              {note && <span className="text-stone-600">{t.note(note)}</span>}
            </li>
          ))}
        </ul>
        {t.source}
        <a
          href="https://maps.gsi.go.jp/development/ichiran.html"
          target="_blank"
          rel="noopener noreferrer"
          hrefLang={locale === 'ja' ? undefined : 'ja'}
          className={inlineLink}
        >
          {t.gsi}
          <span className="sr-only">{t.newTab}</span>
        </a>
        {t.afterGsi}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className={inlineLink}
        >
          © OpenStreetMap contributors
          <span className="sr-only">{t.newTab}</span>
        </a>
        {t.afterOsm}
      </figcaption>
    </figure>
  );
}
