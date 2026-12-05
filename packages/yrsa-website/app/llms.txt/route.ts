import { buildLlmsTxt } from '@/lib/llms';

export const dynamic = 'force-static';

/** AI 向けのサイト案内（https://llmstxt.org/）。ビルド時に生成する */
export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
