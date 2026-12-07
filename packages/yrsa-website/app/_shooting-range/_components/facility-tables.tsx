import Link from 'next/link';

import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';
import { facility, parkLinks } from '@/lib/shooting-range';

import { FactRow, FactTable } from './fact-table';
import { KeepParens } from './keep-parens';
import { rangePages } from '../_lib/pages';
import { figures, inlineLink } from '../_lib/styles';

const text = {
  ja: {
    equipment: '射場の設備',
    lanes: '射座',
    distance: '射撃距離',
    targets: '標的',
    targetMain: '電子標的（Meyton）',
    targetBeam: 'ビームライフル体験は興東電子のビーム標的',
    beamPistol: 'ビームピストル',
    beamPistolValue: `${facility.beamPistol.lanes}射座（銃の貸し出しはありません）`,
    guns: '使用可能な銃',
    noToyGuns: 'BB弾を使うトイガン（玩具）は使えません',
    structure: '形式',
    airConditioning: '空調',
    supplies: 'ペレット・標的紙',
    suppliesValue: '射撃場で頒布しています',
    parkingEtc: '駐車場・沿革など',
    parking: '駐車場',
    overflow: (name: string) => `満車のときは${name}（公園の${facility.parking.overflowFee}駐車場）`,
    barrierFree: 'バリアフリー',
    more: '詳しく',
    history: '沿革',
    certifications: '公認・指定',
    management: '設置・管理',
    owner: (owner: string) => `${owner}が設置`,
    manager: '公園の指定管理者：',
    parkGuide: '公園の施設案内（エアライフル場）',
    newTab: (site: string) => `（${site}・新しいタブで開きます）`,
  },
  en: {
    equipment: 'Range equipment',
    lanes: 'Firing points',
    distance: 'Distance',
    targets: 'Targets',
    targetMain: 'Electronic targets (Meyton)',
    targetBeam: 'Beam rifle sessions use Koto Denshi beam targets',
    beamPistol: 'Beam pistol',
    beamPistolValue: `${facility.beamPistol.lanes} firing point (no pistol rental)`,
    guns: 'Guns allowed',
    noToyGuns: 'Toy guns that fire BB pellets are not allowed',
    structure: 'Type',
    airConditioning: 'Climate',
    supplies: 'Pellets & target paper',
    suppliesValue: 'Available at the range',
    parkingEtc: 'Parking, history and more',
    parking: 'Parking',
    overflow: (name: string) => `If it is full, use ${name} (the park's paid parking)`,
    barrierFree: 'Accessibility',
    more: 'Details',
    history: 'History',
    certifications: 'Certifications',
    management: 'Owner & operator',
    owner: (owner: string) => `Owned by ${owner}`,
    manager: 'Park operator: ',
    parkGuide: 'Park facility guide: air rifle range (Japanese)',
    newTab: (site: string) => ` (${site}, opens in a new tab)`,
  },
} satisfies Record<Locale, unknown>;

/**
 * 射場の設備と、駐車場・沿革などの2つの表（利用案内のページの「施設・設備」）
 *
 * 施設トップでは項目名と答えの長い表が自治体の施設案内のように見えたので（2026-12-06）、施設トップは短い紹介文にし、表はここに寄せた。
 * 幅 1024px 以上では2つの表を左右に並べ、長い1本の表にしない。射座・射撃距離・標的は答えを大きくして表の先頭に置く。
 * 設置者・指定管理者も、各ページの末尾ではなくこの表に書く。
 */
export function FacilityTables({ locale }: { locale: Locale }) {
  const t = text[locale];
  const info = rangeInfo[locale];
  return (
    <div className="grid lg:grid-cols-2 lg:gap-x-16">
      <FactTable caption={t.equipment}>
        <FactRow label={t.lanes}>
          <span className={`${figures} text-xl font-bold`}>{info.facility.lanes}</span>
        </FactRow>
        <FactRow label={t.distance}>
          <span className={`${figures} text-xl font-bold`}>{info.facility.distance}</span>
        </FactRow>
        <FactRow label={t.targets}>
          <span className="text-lg font-bold">{t.targetMain}</span>
          <br />
          <span className="text-stone-700">{t.targetBeam}</span>
        </FactRow>
        <FactRow label={t.beamPistol}>{t.beamPistolValue}</FactRow>
        <FactRow label={t.guns}>
          {info.facility.guns}
          <br />
          <span className="text-stone-700">{t.noToyGuns}</span>
        </FactRow>
        <FactRow label={t.structure}>
          {info.facility.structure}
          <br />
          <span className="text-stone-700">{info.facility.structureNote}</span>
        </FactRow>
        <FactRow label={t.airConditioning}>{info.facility.airConditioning}</FactRow>
        <FactRow label={t.supplies}>{t.suppliesValue}</FactRow>
      </FactTable>
      {/* 幅 1024px 未満は1つ目の表の下に続けて置くので、上端の罫線を引かず、1つの表のように読ませる */}
      <FactTable caption={t.parkingEtc} className="max-lg:border-t-0">
        <FactRow label={t.parking}>
          {info.facility.parkingName} {info.parkingSummary}
          <br />
          <span className="text-stone-700">{t.overflow(info.facility.overflow)}</span>
        </FactRow>
        <FactRow label={t.barrierFree}>
          {info.visitInfo.wheelchair}{' '}
          <Link href={`${rangePages[locale].access.href}#barrier-free`} className={inlineLink}>
            {t.more}
          </Link>
        </FactRow>
        <FactRow label={t.history}>{info.rangeHistory}</FactRow>
        <FactRow label={t.certifications}>
          {info.certifications.map((certification, index) => (
            <span key={certification}>
              {index > 0 && <br />}
              <KeepParens text={certification} />
            </span>
          ))}
        </FactRow>
        <FactRow label={t.management}>
          {t.owner(info.parkManagement.owner)}
          <br />
          <span className="text-stone-700">
            {t.manager}
            <span className="inline-block">{info.parkManagement.manager}</span>
          </span>
          <br />
          {/* 指定管理者の名前の下に、指定管理者が載せているエアライフル場の案内へつなぐ（公園のサイトのページで、新しいタブで開く） */}
          <a
            href={parkLinks.sports}
            target="_blank"
            rel="noopener noreferrer"
            hrefLang={locale === 'ja' ? undefined : 'ja'}
            className={inlineLink}
          >
            {t.parkGuide}
            <span className="sr-only">{t.newTab(info.parkSiteLabel)}</span>
          </a>
        </FactRow>
      </FactTable>
    </div>
  );
}
