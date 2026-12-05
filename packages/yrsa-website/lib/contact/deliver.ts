import { createTransport } from 'nodemailer';
import { z } from 'zod';

import { siteConfig } from '@/lib/config';
import { defaultLocale, type Locale, localizePath } from '@/lib/i18n';
import { shootingRange } from '@/lib/shooting-range';

import type { MailConfig, MailRelayConfig } from './config';
import type { ContactInput } from './schema';
import { recaptchaAction } from './state';

/**
 * お問い合わせをメールと Slack に届ける・reCAPTCHA のトークンを確かめる（サーバーだけで使う）
 */

/** 外部への接続を待つ上限。超えたら失敗として扱い、利用者を待たせ続けない */
const timeoutMs = 10_000;

/** フォームのページの URL（通知に書き添え、どこから届いたかを分かるようにする） */
export function contactPageUrl(locale: Locale = defaultLocale): string {
  return `${siteConfig.baseUrl}${localizePath(locale, '/shooting-range/contact')}`;
}

/**
 * 通知の文面は担当者が読むので日本語にする。英語のページから届いたものは、件名とフォームの名前に「英語」と書き添え、
 * 英語で返事をする必要があると分かるようにする
 */
const formLabels: Record<Locale, string> = { ja: 'お問い合わせフォーム', en: '英語のお問い合わせフォーム' };

/** 通知のメールの差出人の名前 */
const senderName = `${shootingRange.name} お問い合わせフォーム`;

/** 2026-12-06T05:03:00Z → 2026年12月6日 14:03 */
export function formatReceivedAt(date: Date): string {
  return new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', dateStyle: 'long', timeStyle: 'short' }).format(
    date,
  );
}

export function contactMailSubject(inquiry: ContactInput, locale: Locale = defaultLocale): string {
  return `【射撃場お問い合わせ${locale === 'ja' ? '' : '・英語'}】${inquiry.name} 様`;
}

export function contactMailBody(inquiry: ContactInput, receivedAt: Date, locale: Locale = defaultLocale): string {
  return [
    `${shootingRange.name}の${formLabels[locale]}から、次の内容が届きました。`,
    'このメールに返信すると、お問い合わせの方に届きます。',
    '',
    `お名前: ${inquiry.name}`,
    `メールアドレス: ${inquiry.email}`,
    `電話番号: ${inquiry.phone}`,
    `受付日時: ${formatReceivedAt(receivedAt)}`,
    '',
    'お問い合わせ内容:',
    '----------------------------------------',
    inquiry.message,
    '----------------------------------------',
    '',
    `フォーム: ${contactPageUrl(locale)}`,
  ].join('\n');
}

export async function sendContactMail(
  config: MailConfig,
  inquiry: ContactInput,
  receivedAt: Date,
  locale: Locale = defaultLocale,
): Promise<void> {
  const transporter = createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    ...(config.auth && { auth: config.auth }),
    connectionTimeout: timeoutMs,
    greetingTimeout: timeoutMs,
    socketTimeout: timeoutMs,
  });
  await transporter.sendMail({
    from: { name: senderName, address: config.from },
    to: config.to,
    // 返信がそのままお問い合わせの方に届くようにする
    replyTo: { name: inquiry.name, address: inquiry.email },
    subject: contactMailSubject(inquiry, locale),
    text: contactMailBody(inquiry, receivedAt, locale),
  });
}

const RelayResponseSchema = z.object({ ok: z.boolean(), error: z.string().optional() });

/**
 * Google Apps Script のウェブアプリを通して、問い合わせをメールで届ける（scripts/contact-mail-relay.gs）
 *
 * Apps Script は、受け取った件名と本文を、スクリプトの持ち主の Gmail から送る（Gmail のアプリ パスワードを使わない）。
 * 宛先は Apps Script の側で決め、ここからは送らない（合言葉が漏れても、ほかの宛先へのメールには使えない）。
 * ウェブアプリは結果をリダイレクトの先で返すので、リダイレクトをたどって読む。失敗しても HTTP の状態が 200 のことがあるので、
 * 結果の ok で判断する（公開の設定の誤りでログインの画面が返ったときも、JSON でないので失敗にする）。
 */
export async function sendContactMailViaRelay(
  relay: MailRelayConfig,
  inquiry: ContactInput,
  receivedAt: Date,
  locale: Locale = defaultLocale,
): Promise<void> {
  const response = await fetch(relay.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: relay.secret,
      subject: contactMailSubject(inquiry, locale),
      body: contactMailBody(inquiry, receivedAt, locale),
      fromName: senderName,
      // 返信がそのままお問い合わせの方に届くようにする
      replyTo: inquiry.email,
    }),
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`Mail relay responded with ${response.status}`);
  let result: z.infer<typeof RelayResponseSchema>;
  try {
    result = RelayResponseSchema.parse(await response.json());
  } catch {
    throw new Error('Mail relay did not answer in JSON (check that the web app is deployed for anyone)');
  }
  if (!result.ok) throw new Error(`Mail relay refused the inquiry: ${result.error ?? 'unknown error'}`);
}

/** Slack の書式の記号を文字として出す（<!channel> などの呼び出しやリンクにさせない） */
export function escapeSlackText(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function contactSlackText(inquiry: ContactInput, receivedAt: Date, locale: Locale = defaultLocale): string {
  const quoted = escapeSlackText(inquiry.message)
    .split(/\r?\n/)
    .map((line) => `>${line}`)
    .join('\n');
  return [
    `*射撃場へのお問い合わせ*（<${contactPageUrl(locale)}|${locale === 'ja' ? 'フォーム' : '英語のフォーム'}>から）`,
    `*お名前:* ${escapeSlackText(inquiry.name)}`,
    `*メール:* ${escapeSlackText(inquiry.email)}`,
    `*電話:* ${escapeSlackText(inquiry.phone)}`,
    `*受付:* ${formatReceivedAt(receivedAt)}`,
    '*内容:*',
    quoted,
  ].join('\n');
}

export async function postContactToSlack(
  webhookUrl: string,
  inquiry: ContactInput,
  receivedAt: Date,
  locale: Locale = defaultLocale,
): Promise<void> {
  const text = contactSlackText(inquiry, receivedAt, locale);
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`Slack webhook responded with ${response.status}`);
}

/** reCAPTCHA v3 の点数（0.0〜1.0。1.0 ほど人らしい）。これ未満は受け付けない（Google の既定のしきい値） */
export const recaptchaMinScore = 0.5;

const SiteVerifySchema = z.object({
  success: z.boolean(),
  score: z.number().optional(),
  action: z.string().optional(),
  'error-codes': z.array(z.string()).optional(),
});

/**
 * reCAPTCHA v3 のトークンを確かめる
 *
 * @returns 人の送信と判定できたら true。確認の通信に失敗したときは例外を投げる
 */
export async function verifyRecaptcha(secret: string, token: string): Promise<boolean> {
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`reCAPTCHA siteverify responded with ${response.status}`);
  const result = SiteVerifySchema.parse(await response.json());
  return result.success && result.action === recaptchaAction && (result.score ?? 0) >= recaptchaMinScore;
}
