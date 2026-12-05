import { siteConfig } from '@/lib/config';
import {
  accessSummary,
  airGunPermit,
  beamRifleExperience,
  beamRifleHoursLabel,
  beamRifleRental,
  beamRifleTotals,
  disabilityDiscount,
  facility,
  formatDate,
  formatTime,
  formatYen,
  hourlyFees,
  infoUpdatedAt,
  openingHours,
  openingHoursLabel,
  parkLinks,
  parkManagement,
  parkingNote,
  rangeHistory,
  shootingRange,
  shootingRangeAddress,
  visitInfo,
} from '@/lib/shooting-range';

const url = (path: string) => `${siteConfig.baseUrl}${path}`;

/**
 * /llms.txt の本文（https://llmstxt.org/ の形式）
 *
 * AI の検索・回答が射撃場の基本情報を取り違えないよう、ページと同じ lib/shooting-range.ts から組み立てる。
 */
export function buildLlmsTxt(): string {
  const fees = hourlyFees
    .map((fee) => `${fee.category} 市内${formatYen(fee.resident)}・市外${formatYen(fee.nonResident)}`)
    .join(' / ');

  const beamRifles = beamRifleTotals
    .map((total) => `${total.category} 市内${formatYen(total.resident)}・市外${formatYen(total.nonResident)}`)
    .join(' / ');

  return [
    `# ${siteConfig.name}`,
    '',
    `> 神奈川県横須賀市のライフル射撃団体の公式サイトです。協会が競技会や教室を開く「${shootingRange.name}」（横須賀市営・日本ライフル射撃協会公認）の利用案内と、競技会の案内・結果を載せています。`,
    '',
    `## ${shootingRange.name}`,
    '',
    `- 別名: ${shootingRange.alternateName}`,
    `- 沿革: ${rangeHistory}`,
    `- 所在地: 〒${shootingRange.address.postalCode} ${shootingRangeAddress}（公園「${shootingRange.park}」の中）`,
    `- 施設: ${facility.distance}・${facility.lanes}、${facility.targets.join('・')}、${facility.beamPistol.note}。使える銃は${facility.guns}のみで、BB弾を使うトイガン（玩具）の射撃場ではありません`,
    `- 営業時間: ${openingHoursLabel}（最終受付 ${formatTime(openingHours.lastEntry)}）。団体の利用は${formatTime(openingHours.group.opens)}〜${formatTime(openingHours.group.closes)}。${openingHours.busy}`,
    `- 休場日: ${openingHours.closedDay}（月曜日が祝日なら営業し、祝日明けの最初の平日が休場）、${openingHours.yearEndClosure}`,
    `- 利用料金（1時間）: ${fees}。市内料金は横須賀市内在住・在勤・在学の方。${disabilityDiscount}`,
    `- ビームライフル体験: 銃の所持許可は不要。${openingHours.beamRifle.eligibility}、初心者の受付 ${beamRifleHoursLabel}。${visitInfo.beginner}。${beamRifleExperience.seated}。${beamRifleExperience.score}。${beamRifleExperience.record}。レンタル料 ${formatYen(beamRifleRental.general)}（小中高生は${formatYen(beamRifleRental.student)}）＋施設利用料`,
    `- ビームライフル体験1時間の合計: ${beamRifles}`,
    '- 予約: 通常の利用は不要（大会等で利用できない日があります）',
    `- 支払い: ${visitInfo.payment}。${visitInfo.ticket}`,
    `- お子さま・見学: ${openingHours.beamRifle.eligibility}なら、${visitInfo.children}。${visitInfo.observation}`,
    `- 服装・飲食: ${visitInfo.dress}。${visitInfo.food}`,
    `- 車椅子: ${visitInfo.wheelchair}`,
    `- 設備: ${facility.airConditioning}。${facility.supplies}`,
    `- エアライフル・エアピストル: ${airGunPermit.requirement}。${airGunPermit.procedure}（${airGunPermit.policeGuide.url}）`,
    `- 臨時休場: ${visitInfo.closure}（${parkLinks.official}）`,
    `- アクセス: ${accessSummary.transit}、${accessSummary.busStopWalk}。お車は${accessSummary.car}。${parkingNote}`,
    `- 電話・FAX（射撃場直通）: ${shootingRange.telephone}（公園・駐車場のことは${parkManagement.office.name} ${parkManagement.office.telephone}、${parkManagement.office.hours}）`,
    `- 運営: 設置は${parkManagement.owner}、公園の指定管理者は${parkManagement.manager}`,
    `- 掲載情報の更新日: ${formatDate(infoUpdatedAt)}`,
    '',
    `- [射撃場の概要](${url('/shooting-range')}): 本日の一般練習・ビーム体験の可否、日ごとの利用案内（予定表）、施設概要、この射撃場で開く大会・教室`,
    `- [利用案内・料金](${url('/shooting-range/guide')}): 営業時間（ビームライフル体験・団体利用の時間を含む）、料金表、ご来場の前に、利用の流れ、日ごとの一般練習・ビーム体験の可否、よくある質問`,
    `- [ビームライフル射撃体験](${url('/shooting-range/beam-rifle')}): 所持許可・予約なしでできる体験の内容、体験できる日、当日の流れ、合計料金（親子の例）、服装・持ち物、体験・教室・キッズ大会の対象の違い、よくある質問`,
    `- [大会・教室](${url('/shooting-range/competitions')}): 次回の大会の日程・申込締切・申込先・要項・射座割・成績と、大会の日の一般利用の可否`,
    `- [お知らせ](${url('/shooting-range/news')}): 臨時休場・臨時開場、大会の日の一般練習・ビーム体験への影響、射撃場からのお知らせ（今日から2か月先まで）`,
    `- [アクセス・駐車場](${url('/shooting-range/access')}): 地図、駐車場から券売機・受付までの順路、満車のときの第2駐車場（有料）、電車・バスとお車での道順、バリアフリー`,
    '',
    '## 競技会・協会',
    '',
    `- [競技会一覧](${url('/competitions')}): 協会が開く競技会の案内と結果`,
    `- [月例会（G4）](${url('/competitions/monthly')}): ${shootingRange.name}で毎月開く射撃大会`,
    `- [ライフル射撃教室](${url('/competitions/rifle-shooting-class')}): 小学4年生〜中学3年生の射撃教室とキッズ大会`,
    `- [協会紹介](${url('/about')}): ${siteConfig.name}について`,
    '',
  ].join('\n');
}
