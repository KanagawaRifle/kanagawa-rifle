import { z } from 'zod';

// ブラウザ（お問い合わせフォームの送信前の確認）でも使う。Zod は最初に Function('') を試して eval が使えるかを調べ、
// 本番の CSP（unsafe-eval なし）がそれを止めて違反として記録する（Lighthouse のベストプラクティスの inspector-issues）。
// jitless にすると試さずに検証する（lib/env.ts と同じ）
z.config({ jitless: true });

/**
 * 射撃場のお問い合わせフォームの入力
 *
 * ブラウザ（送信前の確認）とサーバー（送信の処理）の両方で同じ規則を使う。
 * 名前・メールアドレス・電話番号は改行などの制御文字を受け付けない（メールの件名やヘッダーに入るため）。
 * 誤りは文ではなく種類（ContactErrorCode）で返し、フォームがページの言語の文にする（contact-form.tsx）。
 */

/** 入力欄の name 属性 */
export const contactFieldNames = ['name', 'email', 'phone', 'message'] as const;

export type ContactField = (typeof contactFieldNames)[number];

/** 入力できる最大の文字数（入力欄の maxLength にも使う） */
export const contactLimits = { name: 50, email: 254, phone: 20, message: 2000 } as const;

const singleLine = /^[^\p{Cc}]*$/u;
/** 改行・タブ以外の制御文字（制御文字でないもの・改行・タブ以外の文字） */
const controlExceptNewline = /[^\P{Cc}\n\r\t]/u;

/**
 * 入力の誤りの種類
 *
 * - required: 空
 * - tooLong: 長すぎる（contactLimits）
 * - invalidChars: 使えない文字（制御文字）がある
 * - invalidEmail: メールアドレスの形でない
 * - invalidPhone: 電話番号に数字・ハイフン・括弧・空白・先頭の + 以外の文字がある
 * - phoneDigits: 電話番号の数字が 10〜15 桁でない（市外局番か国番号が抜けている）
 */
export const contactErrorCodes = [
  'required',
  'tooLong',
  'invalidChars',
  'invalidEmail',
  'invalidPhone',
  'phoneDigits',
] as const;

export type ContactErrorCode = (typeof contactErrorCodes)[number];

/** 全角の英数字・記号を半角にそろえる（全角で入力されたメールアドレス・電話番号も受け付ける） */
const toHalfWidth = (value: string) => value.normalize('NFKC').trim();

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'required' satisfies ContactErrorCode)
    .max(contactLimits.name, 'tooLong' satisfies ContactErrorCode)
    .regex(singleLine, 'invalidChars' satisfies ContactErrorCode),
  email: z
    .string()
    .transform(toHalfWidth)
    .pipe(
      z
        .string()
        .min(1, 'required' satisfies ContactErrorCode)
        .max(contactLimits.email, 'tooLong' satisfies ContactErrorCode)
        .pipe(z.email('invalidEmail' satisfies ContactErrorCode)),
    ),
  phone: z
    .string()
    .transform(toHalfWidth)
    .pipe(
      z
        .string()
        .min(1, 'required' satisfies ContactErrorCode)
        .max(contactLimits.phone, 'tooLong' satisfies ContactErrorCode)
        .regex(/^\+?[\d\-() ]+$/, 'invalidPhone' satisfies ContactErrorCode)
        .refine((value) => {
          const digits = value.replace(/\D/g, '').length;
          return digits >= 10 && digits <= 15;
        }, 'phoneDigits' satisfies ContactErrorCode),
    ),
  message: z
    .string()
    .trim()
    .min(1, 'required' satisfies ContactErrorCode)
    .max(contactLimits.message, 'tooLong' satisfies ContactErrorCode)
    .refine((value) => !controlExceptNewline.test(value), 'invalidChars' satisfies ContactErrorCode),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** 入力欄ごとの最初の誤り（種類） */
export type ContactFieldErrors = Partial<Record<ContactField, ContactErrorCode>>;

/** 送り返して入力欄に戻す値（誤りがあったとき、入力をやり直させない） */
export type ContactValues = Record<ContactField, string>;

/** フォームの値を取り出す（無い欄は空文字） */
export function readContactValues(formData: FormData): ContactValues {
  const read = (field: ContactField) => {
    const value = formData.get(field);
    return typeof value === 'string' ? value : '';
  };
  return { name: read('name'), email: read('email'), phone: read('phone'), message: read('message') };
}

const isContactErrorCode = (value: string): value is ContactErrorCode =>
  (contactErrorCodes as readonly string[]).includes(value);

/** 入力を確かめ、誤りがあれば欄ごとに最初の1件を返す（決めていない種類の誤りは「形が正しくない」として扱う） */
export function validateContact(
  values: ContactValues,
): { success: true; data: ContactInput } | { success: false; errors: ContactFieldErrors } {
  const result = contactSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const errors: ContactFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ContactField;
    errors[field] ??= isContactErrorCode(issue.message) ? issue.message : 'invalidChars';
  }
  return { success: false, errors };
}
