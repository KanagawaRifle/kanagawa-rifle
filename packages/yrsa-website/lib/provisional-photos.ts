/**
 * 射撃場ページの仮置きの写真（2026-12-07、ユーザーの指示で配置。協会が後で撮り直す）
 *
 * 写真の少なさで画面が寂しく、役所の案内のように見えたので、イメージがいちばん湧く写真を選んで仮に置いた。
 * 選んだ写真には掲載の許諾がない公園の公式サイトの写真が含まれるので、public/images/shooting-range/provisional/ の画像は、
 * 同じ名前・同じ画素数の無地の灰色（#e7e5e4）のプレースホルダーにしてある（2026-12-07、ユーザーの指示）。
 * プレースホルダーのあいだは、写真の説明・代替テキスト・出典を画面に出さない（灰色の面に別の写真の説明が付くと誤りになる）。
 * 各項目の name は、入る写真の短い名前（画面には出さない）。
 * 撮り直した写真か、許諾・ライセンスのある写真に、同じ名前・同じ大きさで差し替え、alt・caption・credit・sourceUrl を書く
 * （README の「仮置きの写真」）。この射撃場・公園の写真でないもの（他の射撃場・競技会など）は、説明を「イメージ：」で始めて
 * 撮影場所を書き、この射撃場の写真に見えないようにする。
 */

export interface ProvisionalPhoto {
  /** どちらも読めないブラウザ向けの JPEG */
  src: string;
  webp: string;
  /** 幅 800px に縮めた WebP（元の幅が 800px を超える写真だけ）。狭い画面や小さな枠ではこちらを読む */
  webpSmall?: string;
  width: number;
  height: number;
  /** 代替テキスト。プレースホルダーのあいだは空（飾りとして読み上げない） */
  alt: string;
  /** 入る写真の短い名前（画面には出さない。出典の一覧では写真の名前に使う） */
  name: string;
  /** 画面に出す説明。この射撃場・公園の写真でないものは「イメージ：」で始める。プレースホルダーのあいだは無し */
  caption?: string;
  /** 画面に出す出典。プレースホルダーのあいだは無し */
  credit?: string;
  /** 出典のページ */
  sourceUrl?: string;
}

const base = '/images/shooting-range/provisional';

/** プレースホルダーの写真。name は入る写真の短い名前（画面には出さない） */
function photo(file: string, width: number, height: number, name: string) {
  return {
    src: `${base}/${file}.jpg`,
    webp: `${base}/${file}.webp`,
    ...(width > 800 && { webpSmall: `${base}/${file}-800.webp` }),
    width,
    height,
    alt: '',
    name,
  } satisfies ProvisionalPhoto;
}

/**
 * 幅 768px 未満の最初の画面に出す写真を、そこで見える範囲だけに切り抜いた小さな画像（AVIF と、読めないブラウザ向けの WebP）
 *
 * 狭い画面の写真の帯は、写真の一部（横長の帯）しか見せない。元の写真のまま読むと、花畑や桜のように細かい写真は 100〜300KB になり、
 * Lighthouse のモバイルで写真が LCP になって性能が 100 に届かなかった（2026-12-07）。切り抜いて 11〜24KB にした。
 * 写真を差し替えたら、同じ範囲で切り抜き直す（README の「仮置きの写真」）。
 */
export interface NarrowImage {
  /** AVIF の srcset（幅の記述子を付けて複数を並べてもよい） */
  avif: string;
  webp: string;
  /** srcset に幅の記述子を付けたときの sizes */
  sizes?: string;
}

function narrow(name: string): NarrowImage {
  return { avif: `${base}/${name}-narrow.avif`, webp: `${base}/${name}-narrow.webp` };
}

/** 各ページの写真の帯（3:1）と、施設トップの花畑の写真（ほぼ正方形の枠）の、狭い画面の切り抜き */
export const narrowImages = {
  rangeLanes: narrow('range-lanes'),
  rangeFront: { avif: '/images/shooting-range/hero-narrow.avif', webp: '/images/shooting-range/hero-narrow.webp' },
  competitionHall: narrow('competition-hall'),
  keikyuTrain: narrow('keikyu-train'),
  poppyField2: narrow('poppy-field-2'),
  /** 施設トップの花畑（狭い画面で幅の約 4 割の枠）。Lighthouse のモバイル（412px・1.75 倍）は 300px 幅で足りる */
  poppyField: {
    avif: `${base}/poppy-field-narrow-300.avif 300w, ${base}/poppy-field-narrow.avif 440w`,
    webp: `${base}/poppy-field-narrow-300.webp 300w, ${base}/poppy-field-narrow.webp 440w`,
    sizes: '40vw',
  },
} as const satisfies Record<string, NarrowImage>;

export const provisionalPhotos = {
  /** 協会の射場の写真（正面。施設トップの最初の写真と同じ。仮置きではないが、ほかの写真と同じ形で使う） */
  rangeFront: {
    src: '/images/shooting-range/hero-2x.jpg',
    webp: '/images/shooting-range/hero-2x.webp',
    width: 1280,
    height: 394,
    alt: '射場の正面。1番から8番までの射座に標的が並ぶ',
    name: '射場の正面',
    caption: '射場の正面。1〜8番の射座に標的が並ぶ',
    credit: '写真：横須賀市ライフル射撃協会',
    sourceUrl: '/',
  },
  rangeLanes: photo('range-lanes', 690, 518, '射撃場の射座'),
  poppyField: photo('poppy-field', 690, 518, 'ポピー・コスモス園（春）'),
  poppyField2: photo('poppy-field-2', 690, 518, 'ポピー・コスモス園（春）'),
  nemophilaField: photo('nemophila-field', 690, 518, '天空の花畑'),
  cosmosField: photo('cosmos-field', 330, 247, 'コスモス'),
  cosmosField2: photo('cosmos-field-2', 330, 247, 'ポピー・コスモス園（秋）'),
  herbGarden: photo('herb-garden', 690, 518, 'ハーブ園'),
  flowerPoppy: photo('flower-poppy', 330, 247, 'ポピー'),
  flowerNemophila: photo('flower-nemophila', 330, 247, 'ネモフィラ'),
  flowerSunflower: photo('flower-sunflower', 330, 247, 'ヒマワリ'),
  flowerCosmos: photo('flower-cosmos', 330, 247, 'コスモス'),
  flowerNanohana: photo('flower-nanohana', 330, 247, 'ナノハナ'),
  scoreMonitor: photo('score-monitor', 1280, 960, '電子標的の得点の画面'),
  laserRifle: photo('laser-rifle', 1280, 1009, 'レーザー式の銃'),
  competitionHall: photo('competition-hall', 1280, 851, '10mエアライフルの競技'),
  stationSign: photo('station-sign', 1280, 720, '京急久里浜駅の駅名標'),
  busTerminal: photo('bus-terminal', 1280, 854, '京急久里浜駅のバスターミナル'),
  keikyuTrain: photo('keikyu-train', 1280, 855, '京急久里浜線の電車'),
} as const satisfies Record<string, ProvisionalPhoto>;

export type ProvisionalPhotoKey = keyof typeof provisionalPhotos;
