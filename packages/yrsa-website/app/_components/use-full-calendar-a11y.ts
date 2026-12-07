import { type RefObject, useEffect } from 'react';

/**
 * FullCalendar の描く表を、読み上げと検査（axe・IBM Equal Access・HTML_CodeSniffer）に合う形に直す（トップの月の表、/projects の一覧）
 *
 * - 月の表は role="grid"（矢印キーで日付を移る部品）で描かれるが、その操作は無い。操作の無い表として role="table"・"cell" にする
 * - 表の名前（月・年度の見出しの id）は、名前を持てない div（.fc-view-harness）に付いている。表へ移す
 * - href の無い a（曜日・日付）の aria-label は、a が名前を持てない要素（generic）なので読まれないことがある。
 *   曜日は列の見出し（th）へ移す。日付の数字には読み上げ用の年月日を中に添えてある（dayCellContentWithDate）
 * - 一覧の日付の見出しは scope="colgroup"（列のまとまりの見出し）で描かれるが、実際は下に続く行の見出し。
 *   各セルは headers でその日の見出しと結んであるので、scope は行のまとまり（rowgroup）にする
 * - 矢印のアイコン（role="img"、名前なし）は読み上げから外す（ボタンの名前は buttonHints・title）
 *
 * FullCalendar は月・年度を移るたびに中を描き直すので、中が変わるたびに付け直す
 */
export function useFullCalendarA11y(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const fix = () => {
      for (const icon of root.querySelectorAll('.fc-icon[role="img"]:not([aria-hidden])')) {
        icon.setAttribute('aria-hidden', 'true');
      }
      const harness = root.querySelector('.fc-view-harness[aria-labelledby]');
      const table = root.querySelector('table.fc-scrollgrid, table.fc-list-table');
      if (harness && table) {
        table.setAttribute('aria-labelledby', harness.getAttribute('aria-labelledby')!);
        harness.removeAttribute('aria-labelledby');
      }
      for (const grid of root.querySelectorAll('table[role="grid"]')) grid.setAttribute('role', 'table');
      for (const cell of root.querySelectorAll('[role="gridcell"]')) cell.setAttribute('role', 'cell');
      for (const link of root.querySelectorAll('a[aria-label]:not([href])')) {
        const header = link.closest('th[role="columnheader"]');
        if (header) header.setAttribute('aria-label', link.getAttribute('aria-label')!);
        link.removeAttribute('aria-label');
      }
      for (const header of root.querySelectorAll('.fc-list-day > th[scope="colgroup"]')) {
        header.setAttribute('scope', 'rowgroup');
      }
    };
    fix();
    const observer = new MutationObserver(fix);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [ref]);
}

/**
 * 月の表の日付の中身。見える数字（「29日」）はそのまま、読み上げには年月日（「2026年11月29日」）を読ませる。
 * 前後の月の日付も、どの月の日か分かる（FullCalendar は年月日を a の aria-label に入れるが、href の無い a では読まれないことがある）
 */
export function dayCellContentWithDate({ date, dayNumberText }: { date: Date; dayNumberText: string }) {
  const fullDate = date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' });
  // 文字はどちらも FullCalendar と Intl が日付から作るもので、外から入る文字は含まない
  return { html: `<span aria-hidden="true">${dayNumberText}</span><span class="sr-only">${fullDate}</span>` };
}
