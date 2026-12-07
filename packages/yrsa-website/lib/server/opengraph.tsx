import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { siteConfig } from '@/lib/config';
import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';

/**
 * OGP 画像のテーマ
 */
export type OgpTheme = 'default' | 'cern' | 'win95' | 'modern' | 'terminal' | 'glass';

/**
 * OGP 画像生成のオプション
 */
export interface CreateOpengraphImageOptions {
  /** ページタイトル */
  title: string;
  /** サブタイトル（オプション） */
  subtitle?: string;
  /** テーマ（デフォルト: "default"） */
  theme?: OgpTheme;
  /** 文字の言語（射撃場のテーマの施設名と字間に使う。既定は日本語） */
  lang?: Locale;
  /** 画像の幅（デフォルト: 1200） */
  width?: number;
  /** 画像の高さ（デフォルト: 630） */
  height?: number;
}

/**
 * OGP 画像を生成する
 */
export async function createOpengraphImage(options: CreateOpengraphImageOptions): Promise<ImageResponse> {
  const { title, subtitle, theme = 'default', width = 1200, height = 630, lang = 'ja' } = options;

  if (theme === 'modern') {
    const lockup = rangeLockup(title, lang);
    const font = await loadRangeDisplayFont([lockup, title, subtitle ?? ''].join(''));
    return new ImageResponse(renderRangeTheme(title, subtitle, lockup, font !== null, lang), {
      width,
      height,
      ...(font && { fonts: [{ name: RANGE_FONT, data: font, weight: 700, style: 'normal' }] }),
    });
  }

  const titleFontSize = title.length > 20 ? 52 : title.length > 12 ? 64 : 72;

  return new ImageResponse(renderTheme(theme, title, subtitle, titleFontSize), {
    width,
    height,
  });
}

/**
 * テーマ別のレンダリング
 */
function renderTheme(
  theme: OgpTheme,
  title: string,
  subtitle: string | undefined,
  titleFontSize: number,
): React.ReactElement {
  switch (theme) {
    case 'cern':
      return renderCernTheme(title, subtitle, titleFontSize);
    case 'win95':
      return renderWin95Theme(title, subtitle, titleFontSize);
    case 'terminal':
      return renderTerminalTheme(title, subtitle, titleFontSize);
    case 'glass':
      return renderGlassTheme(title, subtitle, titleFontSize);
    default:
      return renderDefaultTheme(title, subtitle, titleFontSize);
  }
}

/**
 * 2000年代レトロ風テーマ（トップページ）
 * - ネオングロー効果
 * - グラデーション背景
 * - きらきら装飾
 */
function renderDefaultTheme(title: string, subtitle: string | undefined, titleFontSize: number): React.ReactElement {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f0028 0%, #1a0040 25%, #2d1b69 50%, #1a0040 75%, #0f0028 100%)',
        fontFamily: 'sans-serif',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 背景のグリッド効果 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          display: 'flex',
        }}
      />

      {/* グロー効果の円 */}
      <div
        style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,0,255,0.15) 0%, transparent 70%)',
          display: 'flex',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-150px',
          left: '-100px',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,255,255,0.12) 0%, transparent 70%)',
          display: 'flex',
        }}
      />

      {/* きらきら装飾 */}
      <div
        style={{
          position: 'absolute',
          top: '60px',
          left: '80px',
          fontSize: '28px',
          color: '#ffd700',
          display: 'flex',
          textShadow: '0 0 10px #ffd700, 0 0 20px #ffd700',
        }}
      >
        ✦
      </div>
      <div
        style={{
          position: 'absolute',
          top: '120px',
          right: '120px',
          fontSize: '20px',
          color: '#ff69b4',
          display: 'flex',
          textShadow: '0 0 8px #ff69b4',
        }}
      >
        ✧
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: '140px',
          left: '150px',
          fontSize: '24px',
          color: '#00ffff',
          display: 'flex',
          textShadow: '0 0 10px #00ffff',
        }}
      >
        ✦
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: '100px',
          right: '200px',
          fontSize: '16px',
          color: '#ff00ff',
          display: 'flex',
          textShadow: '0 0 6px #ff00ff',
        }}
      >
        ✧
      </div>

      {/* メインコンテンツ */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 80px',
          maxWidth: '90%',
          position: 'relative',
        }}
      >
        {/* サイト名 */}
        <div
          style={{
            fontSize: '22px',
            color: '#e0b0ff',
            marginBottom: '20px',
            letterSpacing: '0.2em',
            display: 'flex',
          }}
        >
          {siteConfig.name}
        </div>

        {/* タイトル */}
        <div
          style={{
            fontSize: `${titleFontSize}px`,
            fontWeight: 'bold',
            background: 'linear-gradient(180deg, #ffff00 0%, #ffd700 50%, #ffaa00 100%)',
            backgroundClip: 'text',
            color: 'transparent',
            textAlign: 'center',
            lineHeight: 1.2,
            display: 'flex',
            textShadow: '0 0 30px rgba(255, 215, 0, 0.5)',
          }}
        >
          {title}
        </div>

        {/* サブタイトル */}
        {subtitle && (
          <div
            style={{
              fontSize: '26px',
              color: '#00ffff',
              marginTop: '24px',
              textAlign: 'center',
              display: 'flex',
              textShadow: '0 0 15px rgba(0, 255, 255, 0.5)',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      {/* フッター */}
      <div
        style={{
          position: 'absolute',
          bottom: '28px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div
          style={{
            fontSize: '16px',
            color: 'rgba(224, 176, 255, 0.7)',
            letterSpacing: '0.1em',
            display: 'flex',
          }}
        >
          {siteConfig.baseUrl.replace('https://', '')}
        </div>
      </div>
    </div>
  );
}

/**
 * 1990年代 CERN 風テーマ（About ページ）
 * - クラシックな Web 1.0 スタイル
 * - セリフフォント
 * - シンプルなボーダー
 */
function renderCernTheme(title: string, subtitle: string | undefined, titleFontSize: number): React.ReactElement {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#d4d4d4',
        fontFamily: 'serif',
        position: 'relative',
      }}
    >
      {/* ヘッダーライン */}
      <div
        style={{
          position: 'absolute',
          top: '40px',
          left: '60px',
          right: '60px',
          height: '3px',
          background: '#000080',
          display: 'flex',
        }}
      />

      {/* メインコンテンツエリア */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 80px',
          maxWidth: '85%',
          background: '#e8e8e8',
          border: '2px solid #808080',
          boxShadow: '4px 4px 0px #606060',
        }}
      >
        {/* サイト名 */}
        <div
          style={{
            fontSize: '20px',
            color: '#404040',
            marginBottom: '16px',
            display: 'flex',
          }}
        >
          {siteConfig.name}
        </div>

        {/* タイトル */}
        <div
          style={{
            fontSize: `${titleFontSize}px`,
            fontWeight: 'bold',
            color: '#000080',
            textAlign: 'center',
            lineHeight: 1.3,
            display: 'flex',
            borderBottom: '2px solid #000080',
            paddingBottom: '16px',
          }}
        >
          {title}
        </div>

        {/* サブタイトル */}
        {subtitle && (
          <div
            style={{
              fontSize: '24px',
              color: '#404040',
              marginTop: '20px',
              textAlign: 'center',
              display: 'flex',
              fontStyle: 'italic',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      {/* フッター */}
      <div
        style={{
          position: 'absolute',
          bottom: '40px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontSize: '16px',
            color: '#0000cc',
            textDecoration: 'underline',
            display: 'flex',
          }}
        >
          {siteConfig.baseUrl.replace('https://', '')}
        </div>
      </div>

      {/* フッターライン */}
      <div
        style={{
          position: 'absolute',
          bottom: '70px',
          left: '60px',
          right: '60px',
          height: '1px',
          background: '#808080',
          display: 'flex',
        }}
      />
    </div>
  );
}

/**
 * Windows 95 風テーマ（競技会ページ）
 * - 3D ボーダー効果
 * - クラシックなタイトルバー
 * - システムフォント風
 */
function renderWin95Theme(title: string, subtitle: string | undefined, titleFontSize: number): React.ReactElement {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#008080',
        fontFamily: 'sans-serif',
        padding: '40px',
      }}
    >
      {/* ウィンドウ */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '90%',
          maxWidth: '1000px',
          background: '#c0c0c0',
          border: '2px solid #ffffff',
          borderRightColor: '#404040',
          borderBottomColor: '#404040',
          boxShadow: '4px 4px 0px rgba(0,0,0,0.3)',
        }}
      >
        {/* タイトルバー */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '36px',
            background: 'linear-gradient(90deg, #000080 0%, #1084d0 100%)',
            padding: '0 8px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <div
              style={{
                fontSize: '16px',
                display: 'flex',
              }}
            >
              🎯
            </div>
            <div
              style={{
                fontSize: '14px',
                color: '#ffffff',
                fontWeight: 'bold',
                display: 'flex',
              }}
            >
              {siteConfig.shortName} - 競技会情報
            </div>
          </div>
          {/* ウィンドウボタン */}
          <div
            style={{
              display: 'flex',
              gap: '2px',
            }}
          >
            <div
              style={{
                width: '20px',
                height: '20px',
                background: '#c0c0c0',
                border: '1px solid #ffffff',
                borderRightColor: '#404040',
                borderBottomColor: '#404040',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              _
            </div>
            <div
              style={{
                width: '20px',
                height: '20px',
                background: '#c0c0c0',
                border: '1px solid #ffffff',
                borderRightColor: '#404040',
                borderBottomColor: '#404040',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              □
            </div>
            <div
              style={{
                width: '20px',
                height: '20px',
                background: '#c0c0c0',
                border: '1px solid #ffffff',
                borderRightColor: '#404040',
                borderBottomColor: '#404040',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              ×
            </div>
          </div>
        </div>

        {/* コンテンツエリア */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '50px 40px',
            background: '#ffffff',
            margin: '4px',
            border: '2px solid #808080',
            borderRightColor: '#ffffff',
            borderBottomColor: '#ffffff',
            minHeight: '400px',
          }}
        >
          {/* アイコン */}
          <div
            style={{
              fontSize: '48px',
              marginBottom: '20px',
              display: 'flex',
            }}
          >
            📊
          </div>

          {/* タイトル */}
          <div
            style={{
              fontSize: `${Math.min(titleFontSize, 56)}px`,
              fontWeight: 'bold',
              color: '#000080',
              textAlign: 'center',
              lineHeight: 1.2,
              display: 'flex',
            }}
          >
            {title}
          </div>

          {/* サブタイトル */}
          {subtitle && (
            <div
              style={{
                fontSize: '24px',
                color: '#404040',
                marginTop: '16px',
                textAlign: 'center',
                display: 'flex',
              }}
            >
              {subtitle}
            </div>
          )}

          {/* 装飾ボタン */}
          <div
            style={{
              display: 'flex',
              marginTop: '30px',
              padding: '8px 24px',
              background: '#c0c0c0',
              border: '2px solid #ffffff',
              borderRightColor: '#404040',
              borderBottomColor: '#404040',
              fontSize: '14px',
              fontWeight: 'bold',
            }}
          >
            詳細を見る
          </div>
        </div>

        {/* ステータスバー */}
        <div
          style={{
            display: 'flex',
            height: '24px',
            background: '#c0c0c0',
            borderTop: '2px solid #808080',
            padding: '0 8px',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              color: '#000000',
              display: 'flex',
            }}
          >
            {siteConfig.name}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 射撃場のテーマの見出しの書体の名前（ImageResponse に渡す名前） */
const RANGE_FONT = 'RangeDisplay';

/** 射撃場のページの頭と同じ色（app/globals.css の --color-park-*） */
const park = { 100: '#fde4ec', 200: '#f8b6cd', 700: '#c8004a', 900: '#6e0032' };

/**
 * ページの名前の上に添える施設名。施設トップ（名前がエアライフル射撃場）では公園の名前だけにし、施設名を2度書かない
 */
function rangeLockup(title: string, lang: Locale): string {
  const { name, park } = rangeInfo[lang];
  return name.endsWith(title) ? park : name;
}

/**
 * 射撃場のページの見出しの書体（Zen Kaku Gothic New Bold）を、画像に描く文字だけ Google Fonts から読む
 *
 * ページで使う書体のファイル（public/fonts/range-display.woff2）は見出しの文字だけの WOFF2 で、画像を描く satori は
 * WOFF2 を読めず、副題の漢字も入っていない。next/og が日本語の文字を Google Fonts から読むのと同じ方法で、
 * 太字を文字を絞って読む。読めなければ null を返し、next/og の既定の書体で描く（画像が出ないよりよい）。
 */
async function loadRangeDisplayFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const query = new URLSearchParams({ family: 'Zen Kaku Gothic New:wght@700', text: [...new Set(text)].join('') });
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?${query.toString()}`, {
        // TrueType を返させる（新しいブラウザの User-Agent では、satori の読めない WOFF2 が返る）
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1',
        },
        signal: AbortSignal.timeout(5000),
      })
    ).text();
    const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
    if (!url) return null;
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** 射場の写真（協会の写真。ページの頭の写真と同じもの）。読めなければ写真の帯を置かない */
function rangePhoto(): string | null {
  try {
    const data = readFileSync(join(process.cwd(), 'public/images/shooting-range/hero-2x.jpg'));
    return `data:image/jpeg;base64,${data.toString('base64')}`;
  } catch {
    return null;
  }
}

/**
 * 射撃場ページのテーマ（テーマ名は共有済みの URL を変えないため modern のまま）
 *
 * ページの頭と同じ組み方にする: 上に射場の写真の帯、その下の公園のピンクの帯に、施設名と大きなページの名前。
 * 以前の白い帯と濃い緑の帯（協会名・電話番号入り）は、ピンクに作り直したページと合わなくなった（2026-12-07）。
 * 射撃場のページの決まりに合わせ、グラデーション・影・角丸のカード・飾りの図形は使わない。
 */
function renderRangeTheme(
  title: string,
  subtitle: string | undefined,
  lockup: string,
  hasDisplayFont: boolean,
  lang: Locale,
): React.ReactElement {
  const photo = rangePhoto();
  // 英語の名前は日本語より字数が多いので、字数で大きさを決める（2行に折り返しても帯に収まる大きさ）
  const titleFontSize = lang === 'ja' ? (title.length > 9 ? 88 : 104) : title.length > 22 ? 72 : 88;
  const fontFamily = hasDisplayFont ? RANGE_FONT : 'sans-serif';
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: park[700],
        fontFamily,
      }}
    >
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- OGP 画像の中の写真（satori は img だけを描く）
        <img
          src={photo}
          alt=""
          width={1200}
          height={250}
          style={{ width: '100%', height: '250px', objectFit: 'cover', objectPosition: '50% 72%' }}
        />
      )}

      {/* ピンクの帯（ページの頭の TitleBand と同じく、施設名を小さく、ページの名前を大きく） */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flexGrow: 1,
          padding: '0 72px',
        }}
      >
        <div style={{ display: 'flex', fontSize: '34px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          {lockup}
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: '6px',
            fontSize: `${titleFontSize}px`,
            fontWeight: 700,
            color: '#ffffff',
            lineHeight: 1.15,
            // ページの見出しは仮名を詰めて組む（palt）。satori は palt を使わないので、字間を少し詰めて近づける
            // （英字は詰めすぎると読みにくいので、わずかにする）
            letterSpacing: lang === 'ja' ? '-0.05em' : '-0.01em',
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div style={{ display: 'flex', marginTop: '18px', fontSize: '32px', fontWeight: 700, color: park[100] }}>
            {subtitle}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          margin: '0 72px',
          padding: '18px 0 26px',
          borderTop: `1px solid ${park[200]}`,
          fontSize: '22px',
          color: park[100],
          fontFamily: 'sans-serif',
        }}
      >
        {siteConfig.baseUrl.replace('https://', '')}/shooting-range
      </div>
    </div>
  );
}

/**
 * Linux ターミナル風テーマ（Projects ページ）
 * - CRT モニター風
 * - スキャンライン効果
 * - ターミナルプロンプト
 */
function renderTerminalTheme(title: string, subtitle: string | undefined, titleFontSize: number): React.ReactElement {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#0a0a0a',
        fontFamily: 'monospace',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* CRT グロー効果 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(ellipse at center, rgba(0,40,0,0.15) 0%, transparent 70%)',
          display: 'flex',
        }}
      />

      {/* スキャンライン効果 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.15), rgba(0,0,0,0.15) 1px, transparent 1px, transparent 2px)',
          display: 'flex',
        }}
      />

      {/* ターミナルヘッダー */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          height: '40px',
          background: '#1a1a1a',
          borderBottom: '1px solid #333',
          padding: '0 16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '8px',
          }}
        >
          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#ff5f56',
              display: 'flex',
            }}
          />
          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#ffbd2e',
              display: 'flex',
            }}
          />
          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#27ca3f',
              display: 'flex',
            }}
          />
        </div>
        <div
          style={{
            marginLeft: '20px',
            fontSize: '14px',
            color: '#888',
            display: 'flex',
          }}
        >
          user@yrsa: ~/projects
        </div>
      </div>

      {/* ターミナルコンテンツ */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: '40px',
          flex: 1,
        }}
      >
        {/* コマンドライン */}
        <div
          style={{
            display: 'flex',
            fontSize: '16px',
            color: '#00ff00',
            marginBottom: '24px',
          }}
        >
          <span style={{ color: '#00ff00' }}>$</span>
          <span style={{ marginLeft: '8px', color: '#888' }}>cat README.md</span>
        </div>

        {/* 出力 */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            padding: '30px',
            background: 'rgba(0, 255, 0, 0.03)',
            border: '1px solid rgba(0, 255, 0, 0.2)',
            borderRadius: '4px',
          }}
        >
          {/* サイト名 */}
          <div
            style={{
              fontSize: '18px',
              color: '#00aa00',
              marginBottom: '16px',
              display: 'flex',
            }}
          >
            # {siteConfig.name}
          </div>

          {/* タイトル */}
          <div
            style={{
              fontSize: `${Math.min(titleFontSize, 56)}px`,
              fontWeight: 'bold',
              color: '#00ff00',
              lineHeight: 1.3,
              display: 'flex',
              textShadow: '0 0 10px rgba(0, 255, 0, 0.5)',
            }}
          >
            {title}
          </div>

          {/* サブタイトル */}
          {subtitle && (
            <div
              style={{
                fontSize: '22px',
                color: '#00cc00',
                marginTop: '16px',
                display: 'flex',
              }}
            >
              &gt; {subtitle}
            </div>
          )}
        </div>

        {/* カーソル行 */}
        <div
          style={{
            display: 'flex',
            fontSize: '16px',
            color: '#00ff00',
            marginTop: '24px',
          }}
        >
          <span>$</span>
          <span
            style={{
              marginLeft: '8px',
              width: '10px',
              height: '20px',
              background: '#00ff00',
              display: 'flex',
            }}
          />
        </div>
      </div>

      {/* フッター */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '12px 24px',
          background: '#1a1a1a',
          borderTop: '1px solid #333',
          fontSize: '12px',
          color: '#666',
        }}
      >
        <div style={{ display: 'flex' }}>{siteConfig.baseUrl.replace('https://', '')}</div>
        <div style={{ display: 'flex' }}>zsh 5.9</div>
      </div>
    </div>
  );
}

/**
 * iOS 9 + Liquid Glass 風テーマ（Links ページ）
 * - フロストガラス効果
 * - 砂丘風グラデーション
 * - 柔らかい影
 */
function renderGlassTheme(title: string, subtitle: string | undefined, titleFontSize: number): React.ReactElement {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'linear-gradient(135deg, #a5f3fc 0%, #67e8f9 20%, #22d3ee 40%, #06b6d4 60%, #0891b2 80%, #fcd34d 100%)',
        fontFamily: 'sans-serif',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 装飾の円（砂丘風） */}
      <div
        style={{
          position: 'absolute',
          top: '-200px',
          right: '-100px',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.15)',
          display: 'flex',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-150px',
          left: '-50px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          display: 'flex',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '60%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'rgba(252, 211, 77, 0.2)',
          display: 'flex',
        }}
      />

      {/* ガラスパネル */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '50px 70px',
          maxWidth: '80%',
          background: 'rgba(255, 255, 255, 0.25)',
          borderRadius: '32px',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
        }}
      >
        {/* サイト名 */}
        <div
          style={{
            fontSize: '18px',
            color: 'rgba(30, 64, 80, 0.8)',
            marginBottom: '16px',
            fontWeight: '500',
            letterSpacing: '0.05em',
            display: 'flex',
          }}
        >
          {siteConfig.name}
        </div>

        {/* タイトル */}
        <div
          style={{
            fontSize: `${titleFontSize}px`,
            fontWeight: '600',
            color: '#164e63',
            textAlign: 'center',
            lineHeight: 1.2,
            display: 'flex',
          }}
        >
          {title}
        </div>

        {/* サブタイトル */}
        {subtitle && (
          <div
            style={{
              fontSize: '22px',
              color: '#0e7490',
              marginTop: '20px',
              textAlign: 'center',
              display: 'flex',
            }}
          >
            {subtitle}
          </div>
        )}

        {/* ピル型装飾 */}
        <div
          style={{
            display: 'flex',
            marginTop: '28px',
            padding: '10px 28px',
            background: 'rgba(255, 255, 255, 0.5)',
            borderRadius: '100px',
            border: '1px solid rgba(255, 255, 255, 0.6)',
          }}
        >
          <div
            style={{
              fontSize: '14px',
              color: '#0891b2',
              fontWeight: '500',
              display: 'flex',
            }}
          >
            リンク集
          </div>
        </div>
      </div>

      {/* フッター */}
      <div
        style={{
          position: 'absolute',
          bottom: '28px',
          display: 'flex',
          alignItems: 'center',
          padding: '8px 20px',
          background: 'rgba(255, 255, 255, 0.3)',
          borderRadius: '100px',
        }}
      >
        <div
          style={{
            fontSize: '14px',
            color: '#0e7490',
            fontWeight: '500',
            display: 'flex',
          }}
        >
          {siteConfig.baseUrl.replace('https://', '')}
        </div>
      </div>
    </div>
  );
}

/**
 * OGP 画像の URL を生成するヘルパー関数
 */
export function getOpengraphImageUrl(options: Omit<CreateOpengraphImageOptions, 'width' | 'height'>): string {
  const params = new URLSearchParams();
  params.set('title', options.title);
  if (options.subtitle) {
    params.set('subtitle', options.subtitle);
  }
  if (options.theme) {
    params.set('theme', options.theme);
  }
  if (options.lang && options.lang !== 'ja') {
    params.set('lang', options.lang);
  }
  return `/api/ogp?${params.toString()}`;
}
