import type { Locale } from '@/lib/i18n';

/** 日本語の文字（仮名・漢字・全角の記号）の続き */
const japaneseRun = /([぀-ヿ㐀-鿿＀-￯〜・]+)/;

/**
 * 英語のページの文の中の日本語（看板・駅名標・バスの行き先の表記など）に lang="ja" を付ける
 *
 * 現地の表示と照らし合わせられるよう、英語の案内にも日本語の表記を添える所がある。読み上げが日本語として読み、
 * ブラウザが中国語の字形で出さないよう、日本語の続きだけを lang="ja" の span で囲む。日本語のページでは何もしない。
 */
export function MarkJapanese({ locale, text }: { locale: Locale; text: string }) {
  if (locale === 'ja') return text;
  return text.split(japaneseRun).map((part, index) =>
    index % 2 === 1 ? (
      // 分けた順に並ぶだけで並べ替えないので、位置を key にしてよい
      <span key={index} lang="ja">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
