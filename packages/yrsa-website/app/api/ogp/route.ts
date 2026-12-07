import { NextRequest } from 'next/server';
import { z } from 'zod';

import { locales } from '@/lib/i18n';
import { createOpengraphImage, type OgpTheme } from '@/lib/server/opengraph';

/**
 * クエリパラメータのスキーマ
 */
const querySchema = z.object({
  title: z.string().min(1).max(100).default('横須賀市ライフル射撃協会'),
  subtitle: z.string().max(100).optional(),
  theme: z.enum(['default', 'cern', 'win95', 'modern', 'terminal', 'glass']).default('default'),
  lang: z.enum(locales).default('ja'),
});

/**
 * OGP 画像を動的に生成する API エンドポイント
 *
 * @example
 * GET /api/ogp?title=月例会&theme=win95
 * GET /api/ogp?title=ビームライフル射撃体験&subtitle=予約不要・小学5年生以上&theme=modern
 * GET /api/ogp?title=Guide%20%26%20Fees&subtitle=Kurihama%20Flower%20Park&theme=modern&lang=en
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // パラメータを取得
  const rawParams = {
    title: searchParams.get('title') ?? undefined,
    subtitle: searchParams.get('subtitle') ?? undefined,
    theme: searchParams.get('theme') ?? undefined,
    lang: searchParams.get('lang') ?? undefined,
  };

  // バリデーション
  const result = querySchema.safeParse(rawParams);

  if (!result.success) {
    // バリデーションエラー時はデフォルト値で画像を生成
    return await createOpengraphImage({
      title: '横須賀市ライフル射撃協会',
      theme: 'default',
    });
  }

  const { title, subtitle, theme, lang } = result.data;

  const response = await createOpengraphImage({
    title,
    subtitle,
    theme: theme as OgpTheme,
    lang,
  });

  // Cache OGP images for 1 week (they rarely change)
  response.headers.set('Cache-Control', 'public, max-age=604800, s-maxage=604800, stale-while-revalidate=86400');

  return response;
}
