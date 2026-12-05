import { infoBody, infoLabel, infoRow } from '../_lib/styles';

export interface InfoItem {
  /** 項目名（例: お支払い） */
  label: string;
  /** 一目で分かる答え（例: 現金のみ） */
  answer: string;
  children?: React.ReactNode;
}

/**
 * 項目名と短い答えの一覧。公共施設の利用案内の表のように、左に項目名、右に答えと補足を並べる
 *
 * 各項目は「項目名：答え」の順に読み上げられる。
 */
export function InfoList({ label, items }: { label: string; items: InfoItem[] }) {
  return (
    <ul aria-label={label} className="border-t border-stone-300 text-sm" role="list">
      {items.map(({ label: itemLabel, answer, children }) => (
        <li key={itemLabel} className={infoRow}>
          <p className={infoLabel}>
            {itemLabel}
            <span className="sr-only">：</span>
          </p>
          <div className={infoBody}>
            <p className="text-base font-bold text-stone-900">{answer}</p>
            {children && <div className="mt-0.5 leading-relaxed text-stone-700">{children}</div>}
          </div>
        </li>
      ))}
    </ul>
  );
}
