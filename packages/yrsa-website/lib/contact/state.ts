import type { ContactFieldErrors, ContactValues } from './schema';

/**
 * お問い合わせフォームの送信結果（サーバーの処理からフォームへ返す）
 *
 * - invalid: 入力に誤りがある。欄ごとの誤りと、入力欄に戻す値を返す
 * - failed: 受け付けられなかった。unverified は人の送信と確かめられなかったとき（JavaScript が無効・送信が早すぎる・reCAPTCHA の判定）、
 *   delivery はメールにも Slack にも届けられなかったとき
 * - sent: メールか Slack の少なくとも一方に届けた
 */
export type ContactFormState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: ContactFieldErrors; values: ContactValues }
  | { status: 'failed'; reason: ContactFailure; values: ContactValues }
  | { status: 'sent' };

export type ContactFailure = 'unverified' | 'delivery';

export const initialContactFormState: ContactFormState = { status: 'idle' };

/** 人の送信と確かめるための欄の name 属性（入力欄とは別に送る） */
export const contactGuardFields = {
  /** 人には見えない入力欄。自動送信のプログラムだけが書き込む */
  honeypot: 'website',
  /** フォームを表示してから送信するまでの時間（ミリ秒）。ブラウザの時計の差の影響を受けないよう、ブラウザで計って送る */
  elapsedMs: 'elapsedMs',
  /** reCAPTCHA v3 のトークン */
  recaptchaToken: 'recaptchaToken',
} as const;

/** 表示から送信までがこれより短い送信は、人の入力ではないものとして受け付けない */
export const minimumElapsedMs = 3000;

/** reCAPTCHA v3 の action 名（トークンの発行と確認で同じものを使う） */
export const recaptchaAction = 'contact';
