import { siteConfig } from '@/lib/config';

import { specialOpeningHours, toJapanTime, yearEndClosure } from './range-days';

/**
 * くりはま花の国エアライフル射撃場の基本情報
 *
 * 射撃場ページの表示と構造化データ（JSON-LD）の両方がここを参照する。
 * 営業時間・料金・連絡先を変えるときは、このファイルだけを書き換え、infoUpdatedAt も更新する。
 */
export const shootingRange = {
  name: 'くりはま花の国エアライフル射撃場',
  alternateName: '久里浜エアライフル射撃場',
  park: 'くりはま花の国',
  /** 射撃場直通の電話・FAX（046-833-8300 はアーチェリー場、046-833-8282 は公園の管理棟） */
  telephone: '046-833-6990',
  email: siteConfig.email,
  address: {
    postalCode: '239-0832',
    region: '神奈川県',
    locality: '横須賀市',
    street: '神明町1番地',
  },
  /**
   * Google マップに登録された射撃場の位置と place_id（2026-12-05 に Google マップで確認）
   *
   * 緯度経度だけで経路検索すると、近くの別の事業所が目的地になる。地図・経路の URL は名前と place_id で指す。
   */
  geo: { latitude: 35.2216028, longitude: 139.7098156 },
  googlePlaceId: 'ChIJRe-VnQoWGGARyzvab9_iF-4',
  heroImage: {
    /** AVIF は WebP より 4 割ほど小さく画質も高い（2026-12-05 に hero-2x.jpg から作成） */
    avif: '/images/shooting-range/hero.avif',
    avif2x: '/images/shooting-range/hero-2x.avif',
    jpg: '/images/shooting-range/hero.jpg',
    webp: '/images/shooting-range/hero.webp',
    webp2x: '/images/shooting-range/hero-2x.webp',
    jpg2x: '/images/shooting-range/hero-2x.jpg',
    /**
     * 幅 640px 未満で見せる 2:1 の写真（hero-2x.jpg の中央 788×394 を切り出した。2026-12-05 作成）
     *
     * 狭い画面では写真を 2:1 に切り抜いて表示するので、見えない左右を送らない。hero-2x.avif と同じ画質で 4 割ほど小さい。
     */
    narrow: {
      avif: '/images/shooting-range/hero-narrow.avif',
      webp: '/images/shooting-range/hero-narrow.webp',
      width: 788,
    },
    /** 検索結果の表示枠に合わせて hero-2x.jpg の中央を切り出した写真（構造化データ用） */
    crops: [
      '/images/shooting-range/hero-16x9.jpg',
      '/images/shooting-range/hero-4x3.jpg',
      '/images/shooting-range/hero-1x1.jpg',
    ],
    width: 640,
    height: 197,
    alt: 'くりはま花の国エアライフル射撃場の射場。1番から8番までの射座に標的が並ぶ',
  },
} as const;

/**
 * 射撃場がある公園「くりはま花の国」の外部ページ
 *
 * 構造化データで公園を同定するためと、射撃場のページから公園の案内へつなぐために使う（2026年12月に表示を確認）。
 * どれも公園のページで、射撃場だけのページではない。
 */
export const parkLinks = {
  /** 指定管理者が運営する公園の公式サイト */
  official: 'https://www.kanagawaparks.com/kurihama/',
  wikipedia: 'https://ja.wikipedia.org/wiki/%E3%81%8F%E3%82%8A%E3%81%AF%E3%81%BE%E8%8A%B1%E3%81%AE%E5%9B%BD',
  /**
   * 公園の「スポーツ施設」。指定管理者によるエアライフル場の案内（開場時間・料金・駐車場）がある（2026-12-07 に表示を確認）
   *
   * アーチェリー場・トランポリン施設と同じページで、エアライフル場の節へ直接飛べるアンカーは無いので、ページ全体を指す。
   */
  sports: 'https://www.kanagawaparks.com/kurihama/facility/sports.html',
  /** 公園の交通アクセス。第1・第2駐車場の台数・料金・入庫時間がある（2026-12-05 に表示を確認） */
  access: 'https://www.kanagawaparks.com/kurihama/access.html',
  /**
   * 公園のお知らせ。2026-12-05 時点で、台風被害による駐車場の変則的な運営と工事の日程をここで案内している
   *
   * 駐車場の料金・運用は変わるので、当サイトには書き写さず、ここと access へ直接案内する。
   */
  news: 'https://www.kanagawaparks.com/kurihama/news/',
  /**
   * 公園のお知らせ「駐車場ご利用についてのお知らせ【料金変更と注意事項】」（2026-10-19 配信。2026-12-06 に本文を確認）
   *
   * 第2駐車場に障害者用5台があること、第2駐車場門からは園内へ入れず、アーチェリー場横の連絡通路を使うことを書いている。
   */
  parkingNotice: 'https://www.kanagawaparks.com/kurihama/news/2026101916203510549.html',
  /**
   * 公園のお知らせ「くりはま花の国一部開園（１０月２４日より）」（2026-10-19 配信。2026-12-06 に本文を確認）
   *
   * 台風被害による一部開園中の案内。アーチェリー場連絡通路からハーブ園まで徒歩約10分で「階段や急な斜面がございます」とある。
   */
  partialOpeningNotice: 'https://www.kanagawaparks.com/kurihama/news/2026101916220410559.html',
  /** 公園の「お花情報」。花畑ごとの季節の花と、園内で見られる花の一覧がある（2026-12-06 に本文を確認） */
  flowers: 'https://www.kanagawaparks.com/kurihama/flowerinfo.html',
  /** 公園の「公園だより」。公園のスタッフが最新の開花を伝える（2026-12-06 時点の最新は「12月4日 開花情報」） */
  blog: 'https://www.kanagawaparks.com/kurihama/blog/',
} as const;

/** 季節。公園の「お花情報」は見ごろを月でなく季節で書いているので、季節で示す */
export const seasons = ['春', '夏', '秋', '冬'] as const;
export type Season = (typeof seasons)[number];

/**
 * 公園の花畑で見られる季節の花（施設トップの「射撃場のある公園」）
 *
 * 公園の「お花情報」（parkLinks.flowers、2026-12-06 に本文を確認）の「花畑のご紹介」から、花畑ごとの季節の花を書き写した。
 * ポピー・コスモス園は「春にはポピー、秋にはコスモスが約100万本」、天空の花畑は「春にはネモフィラ、夏にはヒマワリ、冬～春にはナノハナ」。
 * 公園は「開花のスケジュールは年によって調整します」としているので、月や日付は書かない。
 * 並びは春から。color は見ごろの帯の色（花の色）。帯は飾りで、見ごろは season の文字でも示す。
 * ポピー・コスモス園の「約100万本」は、行に入れると花の名前の列が折り返すので、表の横の注記に書く（park-section.tsx）。
 */
export const parkFlowers = [
  { name: 'ポピー', season: '春', seasons: ['春'], place: 'ポピー・コスモス園', color: '#ec5a2c' },
  { name: 'ネモフィラ', season: '春', seasons: ['春'], place: '天空の花畑', color: '#5b9ad8' },
  { name: 'ヒマワリ', season: '夏', seasons: ['夏'], place: '天空の花畑', color: '#f2a100' },
  { name: 'コスモス', season: '秋', seasons: ['秋'], place: 'ポピー・コスモス園', color: '#e8649a' },
  { name: 'ナノハナ', season: '冬〜春', seasons: ['冬', '春'], place: '天空の花畑', color: '#f0cf1c' },
] as const satisfies readonly {
  name: string;
  /** 見ごろの季節の文字（公園の表記） */
  season: string;
  /** 見ごろの帯を引く季節 */
  seasons: readonly Season[];
  place: string;
  color: string;
}[];

/** 「神奈川県横須賀市神明町1番地」の形の住所 */
export const shootingRangeAddress = `${shootingRange.address.region}${shootingRange.address.locality}${shootingRange.address.street}`;

const encodedName = encodeURIComponent(shootingRange.name);

/** 地図で射撃場を開く URL（Google Maps URLs の search） */
export const shootingRangeMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedName}&query_place_id=${shootingRange.googlePlaceId}`;

/** 射撃場までの経路検索を開く URL（スマートフォンでは地図アプリが開く） */
export const shootingRangeDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedName}&destination_place_id=${shootingRange.googlePlaceId}`;

/** ページに埋め込む Google マップ（アクセス・駐車場の所在地と、各ページの末尾の「射撃場へのお問い合わせ」） */
export const shootingRangeMapEmbedUrl =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3259.3896962305!2d139.7098156!3d35.2216028!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6018160a9d95ef45%3A0xee17e2df6fda3bcb!2z44GP44KK44Gv44G-6Iqx44Gu5Zu944Ko44Ki44Op44Kk44OV44Or5bCE5pKD5aC0!5e0!3m2!1sja!2sjp!4v1705050269951!5m2!1sja!2sjp';

/**
 * 掲載情報の更新日（YYYY-MM-DD）
 *
 * ページの表示、構造化データの dateModified、サイトマップの lastmod に使う。
 * 2026-12-05 に指定管理者の案内（https://www.kanagawaparks.com/kurihama/facility/sports.html）と照合した。
 * 2026-12-06 に公園の交通アクセスとお知らせ（parkLinks）から、連絡通路の階段・斜面、第2駐車場の障害者用区画、園内から直接入れないことを加えた。
 * 同じ日に運営者（協会）に、専用駐車場の台数（普通車7台＋障害者用1台）、案内図の①〜③の位置、バリアフリーの各項目（barrierFree）を確認した。
 */
export const infoUpdatedAt = '2026-12-06';

/** 2026-12-05 → 2026年12月5日 */
export function formatDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return `${year}年${month}月${day}日`;
}

/** 年末年始の休場期間の表示（例: 年末年始（12月29日〜1月3日）） */
const yearEndClosureLabel = `年末年始（${yearEndClosure.start.month}月${yearEndClosure.start.day}日〜${yearEndClosure.end.month}月${yearEndClosure.end.day}日）`;

/**
 * 営業時間（時刻は HH:MM）
 *
 * 休場日の判定（祝日・年末年始）は lib/range-days.ts にある。
 */
export const openingHours = {
  opens: '08:30',
  closes: '21:00',
  lastEntry: '20:00',
  openDays: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  closedDay: '毎週月曜日',
  /** 月曜日が祝日なら営業し、祝日明けの最初の平日を休場にする（協会に確認、2026-12-05） */
  closedDayNote: '祝日の場合は翌平日',
  yearEndClosure: yearEndClosureLabel,
  /** 初心者のビームライフル体験の受付時間。係員が説明・指導する */
  beamRifle: { opens: '09:00', closes: '15:00', eligibility: '小学5年生以上' },
  /** 団体で利用できる時間 */
  group: { opens: '08:30', closes: '17:00' },
  /** 一般利用が混み合う時間 */
  busy: '毎週火曜日・木曜日の17:00〜20:00は、ライフル射撃教室のため混み合うことがあります。',
} as const;

/**
 * 1時間あたりの施設利用料金（円）。市内料金は横須賀市内在住・在勤・在学の方に適用する
 *
 * rental はビームライフルのレンタル料の区分（beamRifleRental のキー）。
 */
export const hourlyFees = [
  { category: '大人', resident: 300, nonResident: 600, rental: 'general' },
  { category: '高校生', resident: 200, nonResident: 400, rental: 'student' },
  { category: '小中学生', resident: 0, nonResident: 400, rental: 'student' },
] as const;

/** 料金改定日（表示用） */
export const feeRevisionDate = '2026年4月1日';

/** 臨時休場を知らせる公園のサイトの呼び名 */
export const parkSiteLabel = 'くりはま花の国のホームページ';

/**
 * ご来場の前の案内（協会に確認、2026-12-05）
 *
 * 利用案内のページ・よくある質問・/llms.txt で共有する。
 */
export const visitInfo = {
  ticket: '利用券は1時間単位です',
  payment: 'お支払いは券売機で、現金のみです',
  beginner: 'ビームライフル体験は1時間で、係員が説明・指導します',
  /** 対象の学年（openingHours.beamRifle.eligibility）は使う側で添える */
  children: '小学生だけでもご利用いただけます。保護者の付き添いもできます',
  observation: '見学できます',
  dress: '服装の指定はありません。外履きのままお入りいただけます',
  food: '場内で飲食できます',
  wheelchair: '車椅子のまま射座まで移動して、射撃できます',
  reservation: '通常のご利用に予約は不要です',
  closure: `荒天などで臨時に休場するときは、${parkSiteLabel}と当ホームページでお知らせします`,
} as const;

/**
 * 利用券の買い方から返却までの手順（利用案内・ビームライフル体験・アクセスのページで同じ文を使う）
 */
export const ticketFlow = {
  buy: 'アーチェリー場の手前にある事務所の券売機で、利用券をお求めください（現金のみ）',
  /** 協会に確認（2026-12-06）。受付に着いてから戻らないよう、券売機の案内に添える */
  notAtReception: '射撃場の受付では利用券を買えません',
  reception: 'エアライフル場は、アーチェリー場を抜けた先にあります。受付で利用券をお渡しください',
  leave: '係員が利用券に利用時間を書き入れてお返しします',
} as const;

/** 障害者の料金減免 */
export const disabilityDiscount = '障害者手帳をお持ちの方は半額になります';

/** ビームライフルのレンタル料（円）。施設利用料とは別にかかる */
export const beamRifleRental = { general: 870, student: 530 } as const;

/** ビームライフル体験（1時間）の合計額（施設利用料＋レンタル料）。券売機は現金のみなので、持参する額の目安に使う */
export const beamRifleTotals = hourlyFees.map((fee) => ({
  category: fee.category,
  resident: fee.resident + beamRifleRental[fee.rental],
  nonResident: fee.nonResident + beamRifleRental[fee.rental],
}));

/**
 * 親子の体験の合計額の例（大人1人と小学生1人が、それぞれ1時間ビームライフルを体験する）
 *
 * 料金表（hourlyFees・beamRifleRental）から計算するので、料金を改定しても表と例が食い違わない。
 */
export const familyExample = (() => {
  const adult = beamRifleTotals.find((total) => total.category === '大人')!;
  const child = beamRifleTotals.find((total) => total.category === '小中学生')!;
  return {
    adult,
    child,
    resident: adult.resident + child.resident,
    nonResident: adult.nonResident + child.nonResident,
  };
})();

/**
 * 子どもが射撃に参加する3つの方法（一般体験・定期教室・キッズ大会）
 *
 * 対象がそれぞれ違うので、一律の年齢条件にまとめない。出典:
 * - 一般体験: openingHours.beamRifle（公園の指定管理者の案内と協会に確認、2026-12-05）
 * - 定期教室: トップページとヘッダーの募集案内（小学4年生〜中学3年生・毎週火曜日・木曜日）、
 *   年間予定（ジュニアアカデミー練習日、休場日の場合は翌日）。予定表では「射撃教室」と登録している
 * - キッズ大会: 競技会のページ（/competitions/rifle-shooting-class）のキッズライフル射撃競技会の要項
 */
export const youthPrograms = [
  {
    key: 'experience',
    name: 'ビームライフル体験（一般体験）',
    target: openingHours.beamRifle.eligibility,
    schedule: `開場日の${formatTime(openingHours.beamRifle.opens)}〜${formatTime(openingHours.beamRifle.closes)}に受付（大会などで休止する日があります）`,
    application: '予約・申込は不要。当日、券売機で利用券をお求めください',
  },
  {
    key: 'class',
    name: 'ライフル射撃教室（ジュニアアカデミー）',
    target: '小学4年生〜中学3年生',
    schedule: '毎週火曜日・木曜日、17:00〜20:00の間の1時間程度（休場日の場合は翌日）',
    application: '電話またはメールでお申し込みください',
    note: '横須賀市在住・在学の小学5年生〜中学1年生には補助があります。お問い合わせください',
  },
  {
    key: 'kids',
    name: 'キッズ大会（キッズライフル射撃競技会）',
    target: '中学2年生まで',
    schedule: '開催日は予定表でお知らせします',
    application: '電話・FAX・メールでお申し込みください',
  },
] as const;

/**
 * 予定表（Google カレンダー）の読み方の決まり。lib/range-schedule.ts が使う
 *
 * - classPattern: 一般利用を止めない定例の予定（射撃教室）。タイトルで見分け、混雑の注意だけを添える
 * - venuePattern: 場所（location）にこれが含まれていれば射撃場の予定。場所が空なら射撃場の予定とみなす
 * - otherVenues: タイトルにこれが含まれていれば、射撃場の外で開く予定（例: 三県大口径長瀞大会）
 */
export const scheduleRules = {
  classPattern: /射撃教室|アカデミー/,
  classNote: '17:00〜20:00は、ライフル射撃教室のため混み合うことがあります',
  venuePattern: /くりはま|久里浜|花の国|神明町|エアライフル射撃場/,
  otherVenues: ['長瀞', '伊勢原', '千葉県射撃場'],
} as const;

/** 現地の写真。src が無いものは画面に何も出さない（空の枠や「写真を準備しています」は出さない） */
export interface RangePhoto {
  /**
   * 写真の下に出す説明。写っている場所と、そこで確かめること・次に進む先を短く書く
   *
   * 道順は写真がなくても本文（アクセスのページの道順）と案内図だけで分かるようにしてある。
   */
  caption: string;
  /** 写真の代替テキスト。src を入れるときに必ず書く（写っている物と、案内に要る目印を書く） */
  alt?: string;
  /** public からのパス（例: /images/shooting-range/ticket-machine.jpg）。AVIF・WebP があれば avif・webp も入れる */
  src?: string;
  avif?: string;
  webp?: string;
  /** 写真の画素数。縦横比は 4:3 にそろえる（photo-slot.tsx が 4:3 の枠で高さを先に取る） */
  width?: number;
  height?: number;
  /**
   * 駐車場から受付までの地点（arrivalStops）の写真のとき、その地点。説明の前に、本文の道順・案内図と同じ印と名前
   * （「② 事務所の券売機」）を付ける
   */
  stop?: keyof typeof arrivalStops;
}

/**
 * 掲載したい現地の写真（2026-12-06 時点では未撮影。実在の場所や設備を生成画像で代用しない）
 *
 * src を書いた写真だけが、その地点の説明の横に出る。撮影したら public/images/shooting-range/ に置き、src・alt・width・height を書く。
 * 人が写る写真は掲載の同意を取る。リポジトリにある入口の旧写真（app/(ja)/_assets/rifle-shooting.jpg、about の range-entrance.gif）は
 * 葉の飾りを重ねた 320×240 の加工画像で撮影時期も分からないので、道順の写真には使わない。
 * 撮影する地点・向き・構図は README の「現地の写真」にある。
 */
export const rangePhotos: Record<
  | 'carSign'
  | 'parking'
  | 'overflowJunction'
  | 'ticketMachine'
  | 'archeryPath'
  | 'reception'
  | 'accessibleParking'
  | 'rangeEntrance'
  | 'beamExperience'
  | 'beamScreen',
  RangePhoto
> = {
  carSign: { caption: '「くりはま花の国」の看板がある交差点。ここを右折すると、すぐ右側が射撃場' },
  parking: { stop: 'parking', caption: '駐車場の入口。空いていれば停めて、券売機のある事務所へ' },
  overflowJunction: {
    stop: 'turn',
    caption: '第2駐車場から公園の外の道を北へ約350m。ここで公園の方へ曲がり、約120mで専用駐車場',
  },
  ticketMachine: {
    stop: 'office',
    caption: 'アーチェリー場の手前の事務所。ここで利用券を買ってから、射撃場の受付へ',
  },
  archeryPath: { caption: 'アーチェリー場を抜ける通路。この先に射撃場（エアライフル場）がある' },
  reception: {
    stop: 'reception',
    caption: 'アーチェリー場を抜けた先の射撃場（エアライフル場）。ここで利用券を渡す',
  },
  accessibleParking: { caption: '射撃場専用駐車場の障害者用の区画' },
  rangeEntrance: { caption: '射撃場の出入口。段差の有無と、車椅子で通れる幅かが分かる向き' },
  beamExperience: { caption: 'ビームライフル体験の様子。座って、銃を台に載せて撃てる' },
  beamScreen: { caption: '当たった位置と得点が出る画面。撃つたびに表示される' },
};

/**
 * 駐車場から受付までの地点の印。アクセスのページの道順と案内図（access-map.tsx）で同じ印を使う
 *
 * ①〜③は誰もが通る順（専用駐車場 → 事務所の券売機 → 射撃場の受付）、Ⓐ・Ⓑは満車で第2駐車場から歩くときだけ通る地点。
 * 案内図の①〜③の位置は、国土地理院の航空写真・OpenStreetMap の道路・Google マップに登録された施設の位置から決め、
 * 運営者に確かめた（2026-12-06）。印は建物の位置で、建物の入口の位置ではない。
 */
export const arrivalStops = {
  parking: { mark: '①', name: '射撃場専用駐車場' },
  office: { mark: '②', name: '事務所の券売機' },
  reception: { mark: '③', name: '射撃場の受付' },
  overflow: { mark: 'Ⓐ', name: '第2駐車場' },
  turn: { mark: 'Ⓑ', name: '曲がり角' },
} as const;

/**
 * 駐車場から受付までの順路の要約（アクセスのページの冒頭に出す）。
 *
 * 券売機は射撃場の受付とは別の建物（アーチェリー場の手前の事務所）にあり、先に利用券を買う（ticketFlow）。
 */
export const arrivalOrder = [
  `${arrivalStops.parking.mark} ${arrivalStops.parking.name}`,
  `${arrivalStops.office.mark} アーチェリー場の手前の事務所の券売機で利用券を買う`,
  `${arrivalStops.reception.mark} アーチェリー場を抜けた先の射撃場の受付で利用券を渡す`,
] as const;

/**
 * 第2駐車場から射撃場まで歩く道順（Google マップの徒歩ルート、2026-12-06 に確認）
 *
 * 第2駐車場を出て公園の外の道を北へ約350m、公園の方へ曲がって約120m。合計約500m・約8分で、ほぼ平坦。
 * 射撃場の入口は公園の北端（アーチェリー場の側）にあり、車で来るときと同じ道に出る。
 * Google マップは徒歩ルートが実際の状況と違う場合があると注記しているので、目安として書く。
 * 公園のお知らせ（parkLinks.parkingNotice）では、第2駐車場の門から園内へは入れない（2026-10-19 時点）。
 */
export const overflowWalk = {
  distance: '約500m',
  minutes: '約8分',
  route: '第2駐車場を出て、公園の外の道を北へ約350m進み、公園の方へ曲がって約120m',
  source: 'Google マップの徒歩ルートによる目安',
} as const;

/** ビームライフル体験でできること（協会に確認、2026-12-05） */
export const beamRifleExperience = {
  seated: '初めての方やお子さまは、座って銃を台に載せて撃てます',
  score: '撃つたびに、当たった位置と得点が画面に表示されます',
  record: '得点の記録を紙で受け取り、持ち帰れます',
} as const;

/**
 * 空気銃（エアライフル・エアピストル）を撃つための資格
 *
 * 年齢や手数料は改正で変わるため書き写さず、神奈川県警察の手続きの案内へリンクする（2026-12-05 に表示を確認）。
 */
export const airGunPermit = {
  requirement:
    'エアライフル・エアピストルを撃つには、銃刀法に基づく空気銃の所持許可、または年少射撃資格の認定が必要です',
  procedure: '手続きは警察で行います',
  policeGuide: {
    label: '神奈川県警察「銃砲刀剣類関係」の手続き',
    url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/eigyokankei/jutoho/list/',
  },
} as const;

/** 施設の仕様 */
export const facility = {
  lanes: '8射座',
  distance: '10m',
  targets: ['電子標的（Meyton）', 'ビーム標的（興東電子）'],
  /** ビームピストル用の射座。銃の貸し出しはない */
  beamPistol: { lanes: 1, note: 'ビームピストル用1射座（銃の貸し出しはありません）' },
  guns: '空気銃',
  structure: '覆道式',
  /** 「覆道式」の言い換え（一般の方には分からない語なので、表では下に添える） */
  structureNote: '射座から標的までを、トンネルのような屋根と壁で覆った造りです',
  airConditioning: '冷暖房あり',
  /** 所持許可をお持ちの方向けの消耗品（協会に確認、2026-12-05。販売ではなく頒布） */
  supplies: 'ペレット・標的紙を頒布しています',
  /**
   * 射撃場専用の駐車場。台数が少ないため、満車のときは overflow を案内する
   *
   * 運営者（協会）の「駐車場は7台」は普通車の台数で、障害者用の区画はその7台とは別に1台ある（2026-12-06 に運営者に確認）。
   * 指定管理者の案内（parkLinks の sports.html）の「駐車場：普通車用7台、障害者用1台」とも合う。合計は8台。
   * 第2駐車場は公園の有料駐車場（公園の交通アクセスのページで確認、2026-12-05）。料金・運用は parkLinks の案内へつなぐ。
   */
  parking: {
    name: '射撃場専用駐車場',
    regular: 7,
    accessible: 1,
    overflow: '第2駐車場',
    overflowName: 'くりはま花の国 第2駐車場',
    overflowFee: '有料',
  },
} as const;

/**
 * 行き方の要約。概要ページ・よくある質問・説明文で共有する
 *
 * 道順の詳細はアクセスページ（app/_shooting-range/_views/access.tsx）にある。
 */
export const accessSummary = {
  transit: '京急久里浜駅からバス約5分',
  busStopWalk: 'JVCケンウッド前バス停から徒歩6分',
  car: '横浜横須賀道路 佐原ICから久里浜港方面へ',
  /** 公園の中を歩いて来る場合（指定管理者の案内。公園の交通アクセスには、園内から直接は入れないとある） */
  inPark: 'ハーブ園の連絡通路を通ってお越しください',
  inParkNote: '園内から直接は入れません',
  /** 京浜急行バスの時刻・運賃検索（京急バスのサイトからリンクされている検索ページ。2026-12-05 に表示を確認） */
  busTimetableUrl: 'https://transfer-cloud.navitime.biz/keikyubus',
} as const;

/**
 * 公園の管理と、射撃以外の問い合わせ先
 *
 * 射撃場のことは shootingRange.telephone、公園や駐車場のことは管理棟に問い合わせる。
 */
export const parkManagement = {
  owner: '横須賀市',
  /** 指定管理者 */
  manager: 'くりはまフラワーパートナーズ',
  office: { name: 'くりはま花の国 管理棟', telephone: '046-833-8282', hours: '8:30〜17:30' },
} as const;

/**
 * 駐車場の台数と料金の表示（普通車7台＋障害者用1台・無料）。施設トップ・アクセス・利用案内・構造化データ・/llms.txt で同じ文を使う
 *
 * 運営者の「7台」と合計の8台が混ざって読まれないよう、合計だけを書かず内訳で示す。
 */
export const parkingSummary = `普通車${facility.parking.regular}台＋障害者用${facility.parking.accessible}台・無料`;

/** 専用駐車場の合計台数（構造化データの totalSpaces） */
export const parkingTotalSpaces = facility.parking.regular + facility.parking.accessible;

/** 駐車場の案内文 */
export const parkingNote = `射撃場専用の駐車場（${parkingSummary}）があります。台数が少ないため、満車のときは${facility.parking.overflow}をご利用ください。`;

/**
 * バリアフリーの情報。アクセスのページの「確認できた経路・設備」、利用案内の車椅子の項目とよくある質問で使う
 *
 * - 専用駐車場の障害者用区画: 普通車7台とは別に1台で、駐車場の手前側（運営者に確認、2026-12-06。facility.parking）
 * - 車椅子のまま射座へ: 協会に確認（2026-12-05）
 * - 第2駐車場からの道: 公園の外の道を通る（Google マップの徒歩ルート・OpenStreetMap の道路）。距離と「ほぼ平坦」は
 *   Google マップの徒歩ルート（2026-12-06）。歩道があり車椅子で通れることは運営者に確認（2026-12-06）
 * - 駐車場から券売機・受付・射座までの段差と坂、券売機、通路と出入口の幅、車椅子で使えるトイレ、介助の方の料金:
 *   運営者に確認（2026-12-06）
 * - 連絡通路の階段・斜面: 公園のお知らせ（parkLinks.partialOpeningNotice、2026-10-19 配信、2026-12-06 に本文を確認）
 * - 園内から直接入れない: 公園の交通アクセス（parkLinks.access、2026-12-06 に本文を確認）
 * - 第2駐車場の障害者用区画: 公園のお知らせ（parkLinks.parkingNotice）と交通アクセスの駐車場の表（台数は書き写さない）
 *
 * 資料で確かめられなかった項目は、2026-12-06 にすべて運営者に確かめた。新たに分からない項目が出たら、確かめるまで載せない
 * （ページでは射撃場への問い合わせを案内している）。
 */
export const barrierFree = {
  parking: `${facility.parking.name}の手前側に、障害者用の区画が${facility.parking.accessible}台あります（無料）`,
  overflowParking: `${facility.parking.overflow}（公園の${facility.parking.overflowFee}駐車場）にも障害者用の区画があります`,
  overflowRoute: `${facility.parking.overflow}からは公園の外の道を${overflowWalk.distance}歩きます。歩道があり、車椅子で通れます。Google マップの徒歩ルートでは、ほぼ平坦です`,
  parkPath: 'ハーブ園からアーチェリー場横の連絡通路までは徒歩約10分で、階段や急な斜面があります',
  route: '専用駐車場から事務所の券売機・射撃場の受付・射座まで、段差はありません。途中に坂があります',
  ticketMachine: '事務所の券売機は、車椅子のまま操作できます',
  passages: '通路と出入口は、車椅子で通れる幅があります',
  lanes: visitInfo.wheelchair,
  toilet: '車椅子で使えるトイレがあります',
  carer: '介助の方は、射撃をしなければ料金はかかりません',
} as const;

/**
 * 沿革（タウンニュース 2016年5月13日「国際基準のライフル場へ」https://www.townnews.co.jp/0501/2016/05/13/332011.html）
 *
 * 跡地の用途（防空壕・雷管抜き場など）は出典で確かめられていないため書かない。
 */
export const rangeHistory = '1999年に旧海軍施設の跡地に設置。2016年に改装し、電子標的（Meyton）を導入';

/** 公認・指定 */
export const certifications = [
  '神奈川県公安委員会指令第10号（平成11年5月2日）',
  '日本ライフル射撃協会公認射撃場 第305号（平成12年2月19日）',
] as const;

/** 046-833-6990 → +81-46-833-6990（構造化データは国番号付きで書く） */
export function toInternationalPhone(telephone: string): string {
  return telephone.replace(/^0/, '+81-');
}

/** 08:30 → 8:30 */
export function formatTime(time: string): string {
  return time.replace(/^0(\d)/, '$1');
}

/** 0 円は「無料」と表示する */
export function formatYen(amount: number): string {
  return amount === 0 ? '無料' : `${amount.toLocaleString('ja-JP')}円`;
}

/** 開場時間の表示（例: 8:30〜21:00） */
export const openingHoursLabel = `${formatTime(openingHours.opens)}〜${formatTime(openingHours.closes)}`;

/** ビームライフル受付時間の表示（例: 9:00〜15:00） */
export const beamRifleHoursLabel = `${formatTime(openingHours.beamRifle.opens)}〜${formatTime(openingHours.beamRifle.closes)}`;

const allHourlyFees = hourlyFees.flatMap((fee) => [fee.resident, fee.nonResident]);

/** 構造化データの priceRange（例: ¥0〜¥600） */
export const priceRange = `¥${Math.min(...allHourlyFees)}〜¥${Math.max(...allHourlyFees)}`;

export const shootingRangeUrl = `${siteConfig.baseUrl}/shooting-range`;
export const shootingRangePlaceId = `${shootingRangeUrl}#place`;

/** 祝日の月曜日・祝日明けの休場日・年末年始を構造化データに載せる期間（日） */
const SPECIAL_HOURS_DAYS = 400;

/**
 * 射撃場の SportsActivityLocation（LocalBusiness）ノード
 *
 * @param today 祝日・年末年始の営業時間をこの日から載せる（既定はビルドした日の日本時間）
 */
export function shootingRangePlaceSchema(today = toJapanTime(new Date()).date) {
  return {
    '@type': 'SportsActivityLocation',
    '@id': shootingRangePlaceId,
    name: shootingRange.name,
    alternateName: shootingRange.alternateName,
    description:
      '神奈川県横須賀市に所在する横須賀市営のエアライフル射撃場。日本ライフル射撃協会公認射撃場。エアライフル・エアピストル・ビームライフル・ビームピストルの練習・競技会が可能。',
    url: shootingRangeUrl,
    telephone: toInternationalPhone(shootingRange.telephone),
    email: shootingRange.email,
    image: [shootingRange.heroImage.jpg2x, ...shootingRange.heroImage.crops].map(
      (path) => `${siteConfig.baseUrl}${path}`,
    ),
    address: {
      '@type': 'PostalAddress',
      streetAddress: shootingRange.address.street,
      addressLocality: shootingRange.address.locality,
      addressRegion: shootingRange.address.region,
      postalCode: shootingRange.address.postalCode,
      addressCountry: 'JP',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: shootingRange.geo.latitude,
      longitude: shootingRange.geo.longitude,
    },
    hasMap: shootingRangeMapUrl,
    containedInPlace: {
      '@type': 'Park',
      name: shootingRange.park,
      url: parkLinks.official,
      sameAs: [parkLinks.wikipedia],
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: openingHours.openDays,
        opens: openingHours.opens,
        closes: openingHours.closes,
      },
      ...specialOpeningHours(today, SPECIAL_HOURS_DAYS, openingHours),
    ],
    priceRange,
    currenciesAccepted: 'JPY',
    paymentAccepted: 'Cash',
    amenityFeature: [
      {
        '@type': 'LocationFeatureSpecification',
        name: '駐車場',
        value: `${facility.parking.name}：${parkingSummary}`,
      },
      { '@type': 'LocationFeatureSpecification', name: '射座数', value: facility.lanes },
      { '@type': 'LocationFeatureSpecification', name: '射撃距離', value: facility.distance },
      { '@type': 'LocationFeatureSpecification', name: '標的', value: facility.targets.join('、') },
      { '@type': 'LocationFeatureSpecification', name: 'ビームライフル貸出', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'ビームピストル射座', value: facility.beamPistol.lanes },
      { '@type': 'LocationFeatureSpecification', name: '車椅子のまま射撃可能', value: true },
      { '@type': 'LocationFeatureSpecification', name: '車椅子で使えるトイレ', value: true },
      { '@type': 'LocationFeatureSpecification', name: '見学', value: true },
      { '@type': 'LocationFeatureSpecification', name: '飲食', value: true },
      { '@type': 'LocationFeatureSpecification', name: '冷暖房', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'ペレット・標的紙の頒布', value: true },
    ],
    isAccessibleForFree: false,
    publicAccess: true,
    smokingAllowed: false,
  };
}

/** 射撃場の各ページを表す WebPage ノード（inLanguage はページの言語。既定は日本語） */
export function shootingRangeWebPageSchema({
  path,
  name,
  description,
  inLanguage = 'ja',
}: {
  path: string;
  name: string;
  description: string;
  inLanguage?: string;
}) {
  const url = `${siteConfig.baseUrl}${path}`;
  return {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage,
    dateModified: infoUpdatedAt,
    isPartOf: { '@id': `${siteConfig.baseUrl}/#website` },
    about: { '@id': shootingRangePlaceId },
  };
}
