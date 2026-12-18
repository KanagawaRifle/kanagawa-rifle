import { type ApplicationContacts } from './competition-series';
import { shootingRange } from './shooting-range';

/**
 * ヤングスターファイナル（G3）の今年度の大会。競技会のページ（/competitions/young-star-final）とトップページのお知らせで使う
 *
 * 令和8年度（第8回）の要項の改訂版（2026-12-17 公開）による。期日は 2027-02-05〜07 から 2027-02-19〜21 に変わった。
 * 期日は予定表（Google カレンダー）の「ヤングスターファイナル大会」と合わせる。
 * 申込は「18. 参加申込」による: 各団体でとりまとめ、指定の大会参加申込書（Excel）を使い、申込フォーム・メール・FAX で締切までに必着。
 * 射撃場のページの申込案内（lib/competition-series.ts の application）には、まだ載せていない。
 */
export const youngStarFinal = {
  name: '第8回ヤングスターファイナル全国選抜大会',
  fiscalYearLabel: '令和8年度',
  dates: '2027年2月19日（金）〜21日（日）',
  /** 変更前の期日。前の案内を見た人が見落とさないよう、変わったことを書き添える */
  previousDates: '2027年2月5日（金）〜7日（日）',
  venue: shootingRange.name,
  target: '小学生・中学生',
  deadline: '2027年1月20日（水）必着',
  fee: '1種目3,000円',
  details: 'https://static.kanagawa-rifle.org/website/competitions/2026/2027-02-19-young-star-final-details.pdf',
  form: 'https://forms.gle/ujbbkVxB8DMVXBfZA',
  applicationSheet:
    'https://static.kanagawa-rifle.org/website/competitions/2026/2027-02-19-young-star-final-application.xlsx',
  /** 要項が挙げる申込先（申込フォームのほかはメールと FAX だけ。電話は挙げていない） */
  contacts: { email: shootingRange.email, fax: shootingRange.telephone } satisfies ApplicationContacts,
  /** 申込方法の根拠 */
  source: '令和8年度の要項「18. 参加申込」',
} as const;
