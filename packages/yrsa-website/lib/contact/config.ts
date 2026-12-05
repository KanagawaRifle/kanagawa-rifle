import { z } from 'zod';

import { siteConfig } from '@/lib/config';

/**
 * お問い合わせの届け先（サーバーだけで読む。ブラウザに送るコードから import しない）
 *
 * 環境変数は送信のたびに読む。ビルドの時点では設定が無くてもよく、無い届け先は使わない。
 *
 * | 変数                        | 用途                                                                   |
 * | --------------------------- | ---------------------------------------------------------------------- |
 * | `CONTACT_MAIL_TO`           | メールの宛先（省略時はサイトの連絡先 siteConfig.email）                |
 * | `CONTACT_SMTP_USER`         | SMTP のユーザー（Gmail のアドレス）。差出人にも使う                    |
 * | `CONTACT_SMTP_PASSWORD`     | SMTP のパスワード（Gmail はアプリ パスワード）                         |
 * | `CONTACT_SMTP_HOST`         | SMTP サーバー（省略時は smtp.gmail.com）                               |
 * | `CONTACT_SMTP_PORT`         | SMTP のポート（省略時は 465。465 は最初から TLS、それ以外は STARTTLS） |
 * | `CONTACT_MAIL_RELAY_URL`    | メールを中継する Apps Script のウェブアプリの URL                      |
 * | `CONTACT_MAIL_RELAY_SECRET` | 中継に添える合言葉（Apps Script のスクリプト プロパティと同じ値）      |
 * | `CONTACT_SLACK_WEBHOOK_URL` | Slack の Incoming Webhook の URL                                       |
 * | `RECAPTCHA_SECRET_KEY`      | reCAPTCHA v3 のシークレットキー（設定するとトークンを必ず確かめる）    |
 *
 * メールは、中継（CONTACT_MAIL_RELAY_URL）があればそれで送り、SMTP は使わない（同じ問い合わせを2通送らない）。
 * 中継が無ければ、CONTACT_SMTP_USER か CONTACT_SMTP_HOST があるときに SMTP で送る（手元の Mailpit は HOST と PORT だけで送れる）。
 * 中継の宛先は Apps Script の側で決める（CONTACT_MAIL_TO は使わない。scripts/contact-mail-relay.gs）。
 */

export interface MailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth?: { user: string; pass: string };
  from: string;
  to: string;
}

/** Google Apps Script のウェブアプリでメールを送る（Gmail のアプリ パスワードを使わない。scripts/contact-mail-relay.gs） */
export interface MailRelayConfig {
  /** ウェブアプリの URL（https://script.google.com/macros/s/…/exec） */
  url: string;
  /** 合言葉。Apps Script のスクリプト プロパティ RELAY_SECRET と同じ値 */
  secret: string;
}

export interface ContactConfig {
  mail?: MailConfig;
  mailRelay?: MailRelayConfig;
  slackWebhookUrl?: string;
  recaptchaSecret?: string;
}

const optional = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined);

const EnvSchema = z
  .object({
    CONTACT_MAIL_TO: optional.pipe(z.email('CONTACT_MAIL_TO must be an email address').optional()),
    CONTACT_SMTP_USER: optional,
    CONTACT_SMTP_PASSWORD: optional,
    CONTACT_SMTP_HOST: optional,
    CONTACT_SMTP_PORT: optional.pipe(
      z.coerce.number<string>().int().min(1).max(65535, 'CONTACT_SMTP_PORT must be a port number').optional(),
    ),
    CONTACT_MAIL_RELAY_URL: optional.pipe(
      z
        .url({
          protocol: /^https$/,
          hostname: /^script\.google\.com$/,
          error: 'CONTACT_MAIL_RELAY_URL must be an Apps Script web app URL (https://script.google.com/...)',
        })
        .optional(),
    ),
    CONTACT_MAIL_RELAY_SECRET: optional.pipe(
      z.string().min(16, 'CONTACT_MAIL_RELAY_SECRET must be at least 16 characters').optional(),
    ),
    CONTACT_SLACK_WEBHOOK_URL: optional.pipe(
      z.url({ protocol: /^https$/, error: 'CONTACT_SLACK_WEBHOOK_URL must be an https URL' }).optional(),
    ),
    RECAPTCHA_SECRET_KEY: optional,
  })
  .refine((env) => !env.CONTACT_SMTP_USER || env.CONTACT_SMTP_PASSWORD, {
    message: 'CONTACT_SMTP_PASSWORD is required with CONTACT_SMTP_USER',
    path: ['CONTACT_SMTP_PASSWORD'],
  })
  .refine((env) => !env.CONTACT_MAIL_RELAY_URL || env.CONTACT_MAIL_RELAY_SECRET, {
    message: 'CONTACT_MAIL_RELAY_SECRET is required with CONTACT_MAIL_RELAY_URL',
    path: ['CONTACT_MAIL_RELAY_SECRET'],
  });

/**
 * 環境変数から届け先を読む
 *
 * 書き方の誤りは、値を出さずに変数名と理由だけをログに出し、その届け先を使わない（ほかの届け先には送る）。
 */
export function readContactConfig(env: Record<string, string | undefined> = process.env): ContactConfig {
  const result = EnvSchema.safeParse(env);
  if (!result.success) {
    const invalid = new Set(result.error.issues.map((issue) => String(issue.path[0])));
    console.error(
      `[contact] Invalid configuration: ${result.error.issues.map((issue) => `${String(issue.path[0])}: ${issue.message}`).join('; ')}`,
    );
    // 誤りのある変数を除いて読み直す
    const rest = Object.fromEntries(Object.entries(env).filter(([key]) => !invalid.has(key)));
    if (invalid.has('CONTACT_SMTP_PASSWORD')) delete rest.CONTACT_SMTP_USER;
    if (invalid.has('CONTACT_MAIL_RELAY_SECRET')) delete rest.CONTACT_MAIL_RELAY_URL;
    return readContactConfig(rest);
  }

  const vars = result.data;
  const to = vars.CONTACT_MAIL_TO ?? siteConfig.email;
  const port = vars.CONTACT_SMTP_PORT ?? 465;
  const mailRelay: MailRelayConfig | undefined =
    vars.CONTACT_MAIL_RELAY_URL && vars.CONTACT_MAIL_RELAY_SECRET
      ? { url: vars.CONTACT_MAIL_RELAY_URL, secret: vars.CONTACT_MAIL_RELAY_SECRET }
      : undefined;
  const mail: MailConfig | undefined =
    !mailRelay && (vars.CONTACT_SMTP_USER || vars.CONTACT_SMTP_HOST)
      ? {
          host: vars.CONTACT_SMTP_HOST ?? 'smtp.gmail.com',
          port,
          secure: port === 465,
          ...(vars.CONTACT_SMTP_USER &&
            vars.CONTACT_SMTP_PASSWORD && { auth: { user: vars.CONTACT_SMTP_USER, pass: vars.CONTACT_SMTP_PASSWORD } }),
          // Gmail は認証したアカウント以外の差出人を書き換えるので、認証するときはそのアドレスから送る
          from: vars.CONTACT_SMTP_USER ?? to,
          to,
        }
      : undefined;

  return {
    ...(mail && { mail }),
    ...(mailRelay && { mailRelay }),
    ...(vars.CONTACT_SLACK_WEBHOOK_URL && { slackWebhookUrl: vars.CONTACT_SLACK_WEBHOOK_URL }),
    ...(vars.RECAPTCHA_SECRET_KEY && { recaptchaSecret: vars.RECAPTCHA_SECRET_KEY }),
  };
}
