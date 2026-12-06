/**
 * 文の中の全角の括弧（「（12月29日〜1月3日）」「（平成12年2月19日）」など）を、途中で折り返さずに1つの塊として組む
 *
 * 括弧の中の日付が「（12」と「月29日〜1月3日）」のように数字の途中で分かれないようにする。
 * 括弧の中が長い文（1行に収まらないもの）には使わない。
 */
export function KeepParens({ text }: { text: string }) {
  return (
    <>
      {text.split(/(（[^（）]*）)/).map((part, index) =>
        part.startsWith('（') ? (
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
