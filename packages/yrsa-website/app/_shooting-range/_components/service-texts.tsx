import { Fragment } from 'react';

import type { Locale } from '@/lib/i18n';
import { type ServiceKey, serviceTextParts } from '@/lib/range-schedule';

/**
 * 一般練習・ビーム体験の文（「一般練習・ビーム体験とも終日利用不可」）。文字は joinServiceTexts と同じ
 *
 * 答え（「終日利用不可」「大会終了後から利用可（13:00ごろの見込み）」など）は1つのまとまり（inline-block）にして、
 * 行に収まらなければ答えごと次の行に送る。そのままでは狭い欄で「終日利用」「不可」のように答えの途中で折り返した（2026-12-07）。
 * 答えが1行より長いときは、まとまりの中で折り返す。
 */
export function ServiceTexts({ locale, texts }: { locale: Locale; texts: Record<ServiceKey, string> }) {
  return serviceTextParts(texts, locale).map((part) => (
    <Fragment key={part.label}>
      {part.label}
      <span className="inline-block">{part.text}</span>
    </Fragment>
  ));
}
