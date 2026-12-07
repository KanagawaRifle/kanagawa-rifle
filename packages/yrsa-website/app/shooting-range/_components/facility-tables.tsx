import Link from 'next/link';

import {
  certifications,
  facility,
  parkingSummary,
  parkLinks,
  parkManagement,
  parkSiteLabel,
  rangeHistory,
  visitInfo,
} from '@/lib/shooting-range';

import { FactRow, FactTable } from './fact-table';
import { KeepParens } from './keep-parens';
import { rangePages } from '../_lib/pages';
import { figures, inlineLink } from '../_lib/styles';

/**
 * 射場の設備と、駐車場・沿革などの2つの表（利用案内のページの「施設・設備」）
 *
 * 施設トップでは項目名と答えの長い表が自治体の施設案内のように見えたので（2026-12-06）、施設トップは短い紹介文にし、表はここに寄せた。
 * 幅 1024px 以上では2つの表を左右に並べ、長い1本の表にしない。射座・射撃距離・標的は答えを大きくして表の先頭に置く。
 * 設置者・指定管理者も、各ページの末尾ではなくこの表に書く。
 */
export function FacilityTables() {
  return (
    <div className="grid lg:grid-cols-2 lg:gap-x-16">
      <FactTable caption="射場の設備">
        <FactRow label="射座">
          <span className={`${figures} text-xl font-bold`}>{facility.lanes}</span>
        </FactRow>
        <FactRow label="射撃距離">
          <span className={`${figures} text-xl font-bold`}>{facility.distance}</span>
        </FactRow>
        <FactRow label="標的">
          <span className="text-lg font-bold">電子標的（Meyton）</span>
          <br />
          <span className="text-stone-700">ビームライフル体験は興東電子のビーム標的</span>
        </FactRow>
        <FactRow label="ビームピストル">{facility.beamPistol.lanes}射座（銃の貸し出しはありません）</FactRow>
        <FactRow label="使用可能な銃">
          {facility.guns}
          <br />
          <span className="text-stone-700">BB弾を使うトイガン（玩具）は使えません</span>
        </FactRow>
        <FactRow label="形式">
          {facility.structure}
          <br />
          <span className="text-stone-700">{facility.structureNote}</span>
        </FactRow>
        <FactRow label="空調">{facility.airConditioning}</FactRow>
        <FactRow label="ペレット・標的紙">射撃場で頒布しています</FactRow>
      </FactTable>
      {/* 幅 1024px 未満は1つ目の表の下に続けて置くので、上端の罫線を引かず、1つの表のように読ませる */}
      <FactTable caption="駐車場・沿革など" className="max-lg:border-t-0">
        <FactRow label="駐車場">
          {facility.parking.name} {parkingSummary}
          <br />
          <span className="text-stone-700">
            満車のときは{facility.parking.overflow}（公園の{facility.parking.overflowFee}駐車場）
          </span>
        </FactRow>
        <FactRow label="バリアフリー">
          {visitInfo.wheelchair}{' '}
          <Link href={`${rangePages.access.href}#barrier-free`} className={inlineLink}>
            詳しく
          </Link>
        </FactRow>
        <FactRow label="沿革">{rangeHistory}</FactRow>
        <FactRow label="公認・指定">
          {certifications.map((certification, index) => (
            <span key={certification}>
              {index > 0 && <br />}
              <KeepParens text={certification} />
            </span>
          ))}
        </FactRow>
        <FactRow label="設置・管理">
          {parkManagement.owner}が設置
          <br />
          <span className="text-stone-700">
            公園の指定管理者：<span className="inline-block">{parkManagement.manager}</span>
          </span>
          <br />
          {/* 指定管理者の名前の下に、指定管理者が載せているエアライフル場の案内へつなぐ（公園のサイトのページで、新しいタブで開く） */}
          <a href={parkLinks.sports} target="_blank" rel="noopener noreferrer" className={inlineLink}>
            公園の施設案内（エアライフル場）
            <span className="sr-only">（{parkSiteLabel}・新しいタブで開きます）</span>
          </a>
        </FactRow>
      </FactTable>
    </div>
  );
}
