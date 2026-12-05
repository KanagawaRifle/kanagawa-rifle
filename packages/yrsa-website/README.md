# yrsa-website

横須賀市ライフル射撃協会の公式ウェブサイト（`https://yokosuka.kanagawa-rifle.org`）です。
Next.js 16（App Router）、React 19、TypeScript、Tailwind CSS 4 で構成しています。

## 開発

リポジトリのルートで実行します。環境変数は `.env.example` を `.env.local` にコピーして設定してください。

```bash
# 開発サーバー（http://localhost:3000）
npm run -w @acme/yrsa-website dev

# 型・lint・テスト
npm run -w @acme/yrsa-website typecheck
npm run -w @acme/yrsa-website lint
npm run -w @acme/yrsa-website test:coverage

# 本番ビルド（Google Calendar から年間予定 PDF とフィードを更新する）
npm run -w @acme/yrsa-website build

# 検証用ビルド（固定の Calendar 設定と追跡済み PDF を使い、Google API にアクセスしない）
YRSA_VALIDATION_BUILD=1 npm run -w @acme/yrsa-website build
```

ビルドは `public/feed.xml` を書き換えます。検証用ビルドの後は意図しない差分をコミットしないでください。

## 表示速度とアクセシビリティ

全ページで、Lighthouse（モバイル・デスクトップ）の4つの評価がすべて 100、axe-core の違反が 0 件になるようにしています。変更するときは、次の点を崩さないでください。

- ビルドの最後に、`scripts/add-compile-hints.ts` が `.next/static` の JavaScript の先頭へ V8 のコンパイルヒント（`//# allFunctionsCalledOnLoad`）を付けます。
  Vercel では、アダプターが `next build` の中で配布用のコピー（`.next/output/static/_next/static`）を作るので、そちらにも付けます。
  ビルド後に書き換えるため、`next.config.ts` で Vercel の immutable assets（`supportsImmutableAssets`）を止めています。
  手元で Vercel と同じ出力を確かめるときは、`@vercel/next` の `dist/adapter/index.js` を `NEXT_ADAPTER_PATH` に指定してビルドします。
  Chrome がダウンロード中に別のスレッドでコンパイルするので、React・Next.js の起動でメインスレッドが長く止まりません。
  付けないと、モバイルの Total Blocking Time が 100〜600ms になり、性能の評価が 90 前後に下がります。
  先頭に1行足すので、ブラウザ向けのソースマップ（`productionBrowserSourceMaps`）を有効にするときは、行のずれへの対応が要ります。
- トップページの見出しの画像は、`app/_assets/hero.gif`（約 700KB）と同じ 20 コマの AVIF（`public/images/top/hero-640.avif`・`hero-1280.avif`）を先に表示します。
  GIF を差し替えたら AVIF も作り直してください。
  640 幅は `ffmpeg -i hero.gif -vf "scale=640:117:flags=lanczos,format=yuv444p" -c:v libaom-av1 -crf 40 -b:v 0 hero-640.avif`、1280 幅は `scale` を外して `-crf 30` で作りました。
- トップページの予定表（FullCalendar）は、画面に近づいてから読み込みます（`app/_components/lazy-google-calendar.tsx`）。
  FullCalendar はサーバーでは何も描かないので、読み込むまで予定表の場所が空なのは前と同じです。
- 年間予定のページは、calendar の出力（予定の一覧）を読み込み終えるまで、後ろの `ls ~` とプロンプトの行を隠します（`terminal.module.css` の `.afterCalendar`）。
  一覧が伸びて下の行が押し下げられ、レイアウトのずれ（CLS）になるのを防ぎます。
- `'use client'` の部品を `_components/index.ts` から export すると、そこから import するすべてのページにブラウザ向けのコードが入ります（使わなくても入ります）。
  大きな部品（FullCalendar・Radix のダイアログ）は、使うページから直接 import してください。
- 競技会のページの横にスクロールする表は、`ScrollRegion`（`app/competitions/_components/scroll-region.tsx`）で囲み、ページの中で重ならない `label` を付けます。
  中身がはみ出したときだけ、Tab で選べる名前付きの領域になります。
- 競技会・協会案内のページの当時の GIF は、`image-rendering: pixelated` で描きます。高精細の画面でも画素をぼかしません。
- FullCalendar の既定の表示のうち、矢印のアイコン（名前のない画像）・日付のマスの名前（中の予定の文字が入らない）・前後の月の薄い日付（コントラスト不足）は、axe の違反になります。
  トップと射撃場のカレンダーはそれぞれの部品で直しています。新しくカレンダーを置くときは、同じ対処をしてください。
- 検証用ビルドは Google Calendar の API キーが偽物なので、トップと年間予定のページで API が 400 を返し、console にエラーが出ます（本番では出ません）。
  Lighthouse で確かめるときは、API の応答を差し替えるか、本物のキーを使ってください。
- `next start` は HTTP/1.1 と gzip で送るので、Lighthouse のモバイルの LCP が本番（Vercel の HTTP/2 と Brotli）より遅く出ます。
  手元で確かめるときは、HTTP/2 と Brotli で送るプロキシを前に置いてください。

## 射撃場ページの情報更新

射撃場ページ（`/shooting-range` 以下）の営業時間・休場日・料金・連絡先・施設情報は、`lib/shooting-range.ts` にまとめています。
表示・よくある質問・構造化データ（JSON-LD）はすべてこのファイルを参照するので、変更時はここだけを書き換えてください。
書き換えたら `infoUpdatedAt` も更新してください。ページ下部の「掲載情報の更新日」、構造化データの `dateModified`、サイトマップの `lastmod` に使います。
ルートレイアウトの協会の構造化データ、射撃場で開く競技会の構造化データ（`components/event-schema.tsx`）、AI 向けの案内 `/llms.txt`（`lib/llms.ts`）も、射撃場の所在地・営業時間・料金をこのファイルから取ります。
行き方の要約（`accessSummary`）もここにあり、駅・インターからの道順の詳細だけは `app/shooting-range/access/page.tsx` にあります。
各ページのナビゲーション名と見出しは `app/shooting-range/_lib/pages.ts` で管理しています。
射撃場ページの色は `app/globals.css` の `--color-range-*`（`bg-range-800` など）で、カレンダーの CSS も同じ色に揃えています。濃い緑の上で目印にする金色（`--color-range-gold`）は、表示中のページの下線と体験の案内のボタンにだけ使います。
書体は `--font-range`（`font-range`）で、端末の日本語書体だけを使います。
lucide-react 1.x のアイコンは `"use client"` のコンポーネントで、サーバーコンポーネントで使ってもブラウザにコードが送られます。射撃場のページと、全ページに出るヘッダー・フッター・パンくずでは、同じ形の SVG を `components/icons.tsx` から使ってください。

射撃場のページは、施設概要（`/shooting-range`）、利用案内・料金（`/guide`）、ビームライフル射撃体験（`/beam-rifle`）、アクセス（`/access`）の4つです。
ビームライフル体験の質問は体験のページに、それ以外の質問は利用案内のページに載せ、同じ質問を2ページに載せないでください。
画面はスポーツ施設・観光施設の案内に合わせます。ページ切り替えと見出しは濃い緑の帯にまとめ、本文は白地に罫線で区切ります。施設概要のページには写真とビームライフル体験の案内を置きます。
グラデーション・影・角丸のカード・飾りのアイコン・絵文字は使いません。
時間は「開場」「休場」と書きます。「営業時間」は、検索でよく使われる語として title と description にだけ残しています。各ページの冒頭で表の内容を文章で繰り返したり、見出しの下にキャッチコピーを置いたりしないでください。
「はじめての方」「〜したい方へ」のような利用者別の節や案内は作らず、ビームライフル体験・団体利用の時間の違いは利用案内の開場時間の表に行として載せます。

### 休場日と「本日の開場状況」

休場日（月曜日、月曜日が祝日なら祝日明けの最初の平日、年末年始）は `lib/range-days.ts` で判定します。
祝日は `lib/japanese-holidays.ts` が法律の規定から計算します。春分の日・秋分の日は近似式で求めるので、官報で翌年の日付が公表されたら（毎年2月）`lib/range-days.test.ts` に加えて確かめてください。
一度限りの特例の祝日ができたときは、計算に入らないので追加が必要です。

施設概要と利用案内のページの「本日の開場状況」は、ブラウザで日本時間の日付から求めます。JavaScript が動くまでは通常の開場時間を表示します。
構造化データの祝日・年末年始の営業時間は、ビルドした日から400日分を出します。配布のたびにビルドし直すので、長く配布しないときは古くなる点に注意してください。

構造化データの写真は `hero-2x.jpg` と、その中央を 16:9・4:3・1:1 に切り出した `hero-16x9.jpg`・`hero-4x3.jpg`・`hero-1x1.jpg` です。写真を差し替えたら切り出し直してください。
幅 640px 未満の画面では、`hero-2x.jpg` の中央を 2:1 に切り出した `hero-narrow.avif`・`hero-narrow.webp` を表示します（見えない左右を送らない）。これも写真を差し替えたら作り直してください。

## 配布

Vercel が `packages/yrsa-website` をルートディレクトリとしてビルドし、`2.x` を本番に配布します。
`vercel.json` の `installCommand` は npm 12.2.1 を導入してから、このワークスペースで `npm ci` を実行します。
ルートだけに宣言された開発依存は入らないため、ビルドに要る依存はこのワークスペースに宣言してください。

Vercel のプロジェクトには次の環境変数を設定します。

| 変数                                    | 用途                          |
| --------------------------------------- | ----------------------------- |
| `NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY`   | Google Calendar API キー      |
| `NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN`   | 予定表示に使うカレンダー      |
| `NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL` | 年間予定 PDF に使うカレンダー |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`         | Google Analytics（省略可）    |
