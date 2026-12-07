import type { Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

import { infoBody, infoLabel, infoRow } from '../_lib/styles';

export interface InfoItem {
  /** 項目名（例: お支払い） */
  label: string;
  /** 短い答え（例: 現金のみ）。金額などを途中で折り返さないときは span で囲んで渡す */
  answer: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * 項目名と短い答えの一覧。左に項目名、右に答えと補足を並べ、広い画面では2列に組む（幅 640px 未満では項目名を上に置く。infoRow）
 *
 * 各項目は「項目名：答え」の順に読み上げられる（英語のページでは「Label: answer」）。
 */
export function InfoList({ locale, label, items }: { locale: Locale; label: string; items: InfoItem[] }) {
  return (
    <ul aria-label={label} className="grid border-t border-stone-300 text-sm md:grid-cols-2 md:gap-x-10" role="list">
      {items.map(({ label: itemLabel, answer, children }) => (
        <li key={itemLabel} className={cn(infoRow, 'sm:grid-cols-[7.5rem_1fr] md:grid-cols-[6rem_1fr]')}>
          <p className={infoLabel}>
            {itemLabel}
            <span className="sr-only">{locale === 'ja' ? '：' : ': '}</span>
          </p>
          <div className={infoBody}>
            {/* 答えは短い句なので文節で折り返す（「あり」「ます」のように語の途中で分かれない） */}
            <p className="text-base leading-snug font-bold [word-break:auto-phrase] text-stone-900">{answer}</p>
            {children && <div className="mt-1 leading-relaxed text-stone-700">{children}</div>}
          </div>
        </li>
      ))}
    </ul>
  );
}
