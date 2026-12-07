/**
 * 文の中の全角の括弧（「（12月29日〜1月3日）」「（平成12年2月19日）」など）と番号（「第305号」）を、途中で折り返さずに1つの塊として組む
 *
 * 括弧の中の日付が「（12」と「月29日〜1月3日）」のように数字の途中で分かれず、番号が「第」と「305号」に分かれないようにする。
 * 括弧の中が長い文（1行に収まらないもの）には使わない。英語の文の半角の括弧（「(Dec 29 – Jan 3)」）も同じく1つの塊にする。
 */
export function KeepParens({ text }: { text: string }) {
  return (
    <>
      {text.split(/(（[^（）]*）|\([^()]*\)|第\d+号)/).map((part, index) =>
        part.startsWith('（') || part.startsWith('(') || /^第\d+号$/.test(part) ? (
          // 分けた順に並ぶだけで並べ替えないので、位置を key にしてよい
          <span key={index} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
