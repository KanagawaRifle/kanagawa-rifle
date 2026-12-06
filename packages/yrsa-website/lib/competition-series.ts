import { addDays, type DateKey } from './japanese-holidays';
import { shootingRange } from './shooting-range';

/**
 * 射撃場で開く大会・教室の、申込先・締切・資料
 *
 * 開催日は予定表（Google カレンダー）にだけ書き、ここには書かない（二重に入力しない）。
 * 予定のタイトルを titlePattern で見分けて、その回の申込先・締切・資料につなぐ。
 * 資料（要項・射座割・成績）の URL は、これまでどおり競技会のページと同じものを使う。
 * その回の予定の説明に書いた資料は、ここに書いた資料に重ねて射撃場のページに出す（lib/event-documents.ts）。
 */

/**
 * 資料の状態
 *
 * - published: 掲載済み（url は PDF か、当サイトのページ。revised は資料に書かれた最終改訂日。note は予定表に添えた書き込み（「12/3更新」など））
 * - planned: 公開予定（要項などで当サイトに掲載すると決まっているもの）
 * - unpublished: 当サイトに掲載していない
 * - none: その回には無い
 */
export type DocumentStatus =
  | { status: 'published'; url: string; revised?: DateKey; revisedNote?: string; note?: string }
  | { status: 'planned' }
  | { status: 'unpublished' }
  | { status: 'none' };

export const documentStatusLabels = {
  planned: '公開予定',
  unpublished: '未掲載',
  none: '該当なし',
} as const;

export const documentLabels = { details: '要項', startLists: '射座割', results: '成績' } as const;
export type DocumentKey = keyof typeof documentLabels;

/** 申込先の電話・FAX・メール */
export interface ApplicationContacts {
  telephone?: string;
  fax?: string;
  email?: string;
}

/** 射撃場直通の電話・FAX（協会の申込もここで受ける）と協会のメール */
const rangeTelephone = shootingRange.telephone;
const associationEmail = shootingRange.email;

export interface CompetitionSeries {
  key: string;
  name: string;
  /** 予定表のタイトルで見分ける */
  titlePattern: RegExp;
  /** 大会の案内（要項・申込方法・過去の資料）のページ */
  href: string;
  /** 申込の方法と締切。締切は開催日の何日前か（要項の書き方を label に残す） */
  application?: {
    methods: string;
    form?: string;
    /** 申込先。methods に挙げた方法の宛先だけを書く（挙げていない方法の宛先を書くと、受け付けると読まれる） */
    contacts?: ApplicationContacts;
    deadline?: { daysBefore: number; label: string };
    /** 申込方法・締切の根拠（要項の項目など） */
    source?: string;
    /** 申込方法に添える注意（電話では受けない、など） */
    note?: string;
  };
  /** 申込状況の一覧（受付名簿・参加者名簿） */
  entryList?: { url: string; label: string };
  /** 成績の一覧のページ */
  results?: string;
}

/** 月例会の申込フォームと参加者名簿（/competitions/monthly と同じ） */
const monthlyForm = 'https://forms.gle/PMy9ES3DSEY1Yuso6';
const monthlyEntries =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vS5ieJThK2GHfOjQS6aTpQzBDDbZ1u6FEGSakUCDr2pd1AUvfOTh_sLfKdaypOb_QcVpwdkQG97GHgo/pubhtml';
/** 冬季ランクリストの申込フォーム（/competitions/rank-list と令和8年度の要項と同じ） */
const rankListForm = 'https://forms.gle/E1pTSoqR4feEPApH8';

export const competitionSeries: readonly CompetitionSeries[] = [
  {
    key: 'monthly',
    name: '月例会（G4）',
    titlePattern: /月例会/,
    href: '/competitions/monthly',
    // 月例会のページ（/competitions/monthly）の「お申込」による
    application: {
      methods: '申込フォーム・電話・FAX・メール',
      form: monthlyForm,
      contacts: { telephone: rangeTelephone, fax: rangeTelephone, email: associationEmail },
      deadline: { daysBefore: 3, label: '開催日の3日前まで' },
    },
    entryList: { url: monthlyEntries, label: '参加者名簿' },
    results: '/competitions/monthly/results',
  },
  {
    key: 'rank-list',
    name: '冬季ランクリスト（G3）',
    titlePattern: /ランクリスト/,
    href: '/competitions/rank-list',
    // 令和8年度の要項「18. 参加申込」による。要項は申込フォーム・メール・FAX だけを挙げ、電話は挙げていない
    // （令和7年度の要項も同じ）。問い合わせ先（21項）もメールと FAX だけ。電話では正式に受けていない（協会に確認、2026-12-06）
    application: {
      methods: '申込フォーム・メール・FAX',
      form: rankListForm,
      contacts: { email: associationEmail, fax: rangeTelephone },
      deadline: { daysBefore: 14, label: '期日の2週間前までに必着' },
      source: '令和8年度の要項「18. 参加申込」',
      // 協会に確認（2026-12-06）: 電話での申込は正式には受けていない
      note: '電話での申込は受け付けていません',
    },
  },
  {
    key: 'kids',
    name: 'キッズ大会',
    titlePattern: /キッズ/,
    href: '/competitions/rifle-shooting-class',
    application: {
      methods: '電話・FAX・メール',
      contacts: { telephone: rangeTelephone, fax: rangeTelephone, email: associationEmail },
    },
    results: '/competitions/rifle-shooting-class/results',
  },
  {
    key: 'young-star',
    name: 'ヤングスターファイナル',
    titlePattern: /ヤングスター/,
    href: '/competitions/young-star-final',
  },
  {
    key: 'big-bore',
    name: '三県大口径大会',
    titlePattern: /大口径/,
    href: '/competitions/big-bore',
  },
  {
    key: 'class',
    name: 'ライフル射撃教室',
    titlePattern: /射撃教室|アカデミー/,
    href: '/competitions/rifle-shooting-class',
    application: { methods: '電話・メール', contacts: { telephone: rangeTelephone, email: associationEmail } },
  },
];

/** 申込先の1項目（FAX は押して送れないのでリンクにしない） */
export interface ContactEntry {
  label: string;
  value: string;
  href?: string;
}

/** 申込先を電話・FAX・メールの順に並べる */
export function contactEntries(contacts: ApplicationContacts | undefined): ContactEntry[] {
  if (!contacts) return [];
  const entries: ContactEntry[] = [];
  if (contacts.telephone) entries.push({ label: '電話', value: contacts.telephone, href: `tel:${contacts.telephone}` });
  if (contacts.fax) entries.push({ label: 'FAX', value: contacts.fax });
  if (contacts.email) entries.push({ label: 'メール', value: contacts.email, href: `mailto:${contacts.email}` });
  return entries;
}

/** 予定のタイトルから大会・教室を見分ける */
export function matchSeries(title: string): CompetitionSeries | undefined {
  return competitionSeries.find((series) => series.titlePattern.test(title));
}

/** 申込の締切日（開催の初日から数える） */
export function deadlineFor(series: CompetitionSeries, startDate: DateKey): DateKey | undefined {
  const deadline = series.application?.deadline;
  return deadline ? addDays(startDate, -deadline.daysBefore) : undefined;
}

/** 年度ごとの資料（要項・射座割・成績）。競技会のページの年度の表と、射撃場のページの回ごとの資料で共有する */
export interface FiscalYearDocuments {
  year: string;
  label: string;
  /** その年度の開催日（初日と最終日）。予定表の予定と、この年度の資料を結び付ける */
  rounds?: readonly { start: DateKey; end: DateKey }[];
  documents: Record<DocumentKey, DocumentStatus>;
  entryList?: { url: string; label: string };
}

/**
 * 冬季ランクリスト（G3）の年度ごとの資料
 *
 * 令和8年度の要項（変更履歴「9月10日 初版作成」）には、射座割の最新版を当協会ホームページに随時公開するとある。
 * 令和5年度の要項は当サイトの /static に置く前提のリンクで、2026-12-05 時点で 404（公開前の確認事項）。
 * 成績は PDF ではなく、data/competitions/rank-list/results.csv から作る結果のページを指す。
 */
export const rankListFiscalYears: readonly FiscalYearDocuments[] = [
  {
    year: '2026',
    label: '令和8年度',
    rounds: [
      { start: '2026-12-05', end: '2026-12-06' },
      { start: '2027-01-09', end: '2027-01-10' },
      { start: '2027-02-13', end: '2027-02-14' },
    ],
    documents: {
      details: {
        status: 'published',
        url: 'https://static.kanagawa-rifle.org/website/competitions/2026/2026-12-05-winter-10m-rank-list-details.pdf',
        revised: '2026-09-10',
        revisedNote: '初版',
      },
      startLists: { status: 'planned' },
      results: { status: 'published', url: '/competitions/rank-list/results/2026' },
    },
    entryList: {
      url: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSJljyFwEUQXU5msbN8e2pI0_b-hutOqsOP1PdfneI6KcK2InJq_1kHG630IrJCXxwrnIXmLNYhh83v/pubhtml',
      label: '受付名簿',
    },
  },
  {
    year: '2025',
    label: '令和7年度',
    documents: {
      details: {
        status: 'published',
        url: 'https://static.kanagawa-rifle.org/website/competitions/2025/2025-12-06-winter-10m-rank-list-details.pdf',
      },
      startLists: {
        status: 'published',
        url: 'https://static.kanagawa-rifle.org/website/competitions/2025/2025-12-06-winter-10m-rank-list-start-lists.pdf',
      },
      results: { status: 'published', url: '/competitions/rank-list/results/2025' },
    },
  },
  {
    year: '2024',
    label: '令和6年度',
    documents: {
      details: {
        status: 'published',
        url: 'https://kraofficial.web.fc2.com/static/competitions/2024/2024-12-07-winter-ar-ap-rank-list-details.pdf',
      },
      startLists: { status: 'unpublished' },
      results: { status: 'published', url: '/competitions/rank-list/results/2024' },
    },
  },
  {
    year: '2023',
    label: '令和5年度',
    documents: {
      details: { status: 'published', url: '/static/competitions/2023/2023-12-02-winter-rank-list-details.pdf' },
      startLists: { status: 'unpublished' },
      results: { status: 'unpublished' },
    },
  },
];

/** シリーズごとの年度の資料（回ごとに結び付けられるもの） */
const fiscalYearsBySeries: Record<string, readonly FiscalYearDocuments[]> = {
  'rank-list': rankListFiscalYears,
};

/** 予定の日付が含まれる回の資料 */
export function documentsFor(series: CompetitionSeries, date: DateKey): FiscalYearDocuments | undefined {
  return fiscalYearsBySeries[series.key]?.find((year) =>
    year.rounds?.some((round) => round.start <= date && date <= round.end),
  );
}
