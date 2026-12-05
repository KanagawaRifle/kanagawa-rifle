/** 構造化データ（JSON-LD）を出力する。`<` をエスケープして script 要素の終端を防ぐ */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
