'use client';

import { type SubmitEvent as ReactSubmitEvent, useActionState, useEffect, useRef, useState } from 'react';

import {
  type ContactErrorCode,
  type ContactField,
  type ContactFieldErrors,
  contactLimits,
  type ContactValues,
  readContactValues,
  validateContact,
} from '@/lib/contact/schema';
import {
  contactGuardFields,
  type ContactFailure,
  type ContactFormState,
  initialContactFormState,
  recaptchaAction,
} from '@/lib/contact/state';
import { intlLocales, type Locale } from '@/lib/i18n';
import { shootingRange } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { getRecaptchaToken, loadRecaptcha } from '../_lib/recaptcha';
import { inlineLink, primaryAction } from '../_lib/styles';

interface ContactFormProps {
  /** ページの言語（フォームの文言と誤りの文） */
  locale: Locale;
  /** 送信を処理するサーバー アクション */
  action: (state: ContactFormState, formData: FormData) => Promise<ContactFormState>;
  /** reCAPTCHA v3 のサイトキー。無ければ reCAPTCHA を使わない */
  recaptchaSiteKey?: string;
}

const fields: {
  name: ContactField;
  type: 'text' | 'email' | 'tel' | 'textarea';
  autoComplete?: string;
}[] = [
  { name: 'name', type: 'text', autoComplete: 'name' },
  { name: 'email', type: 'email', autoComplete: 'email' },
  { name: 'phone', type: 'tel', autoComplete: 'tel' },
  { name: 'message', type: 'textarea' },
];

const fieldId = (name: ContactField) => `contact-${name}`;

/** 文中に置くリンク（電話・メール・Google の規約）を受け取って文を組む */
type WithLinks<T extends string> = (links: Record<T, React.ReactNode>) => React.ReactNode;

interface ContactFormText {
  fields: Record<ContactField, { label: string; hint?: string }>;
  /** 誤りの種類（ContactErrorCode）を、欄ごとの文にする */
  error: (field: ContactField, code: ContactErrorCode) => string;
  failures: Record<ContactFailure, string>;
  sent: { title: string; body: string; followUp: WithLinks<'phone'> };
  noscript: string;
  summary: (count: number) => string;
  /** 誤りの一覧の各行（「お名前: お名前を入力してください」） */
  summaryItem: (label: string, message: string) => string;
  fallback: WithLinks<'email' | 'phone'>;
  allRequired: string;
  honeypot: string;
  privacy: string;
  recaptcha: WithLinks<'privacyPolicy' | 'terms'>;
  privacyPolicy: string;
  terms: string;
  newTab: string;
  submit: string;
  sending: string;
}

const text: Record<Locale, ContactFormText> = {
  ja: {
    fields: {
      name: { label: 'お名前' },
      email: { label: 'メールアドレス' },
      phone: { label: '電話番号', hint: '日中につながる番号（例: 090-1234-5678）' },
      message: {
        label: 'お問い合わせ内容',
        hint: `団体利用・体験のご相談は、希望の日と人数もお書きください（${contactLimits.message}文字まで）`,
      },
    },
    error: (field, code) => {
      const label = text.ja.fields[field].label;
      switch (code) {
        case 'required':
          return `${label}を入力してください`;
        case 'tooLong':
          return field === 'email' || field === 'phone'
            ? `${label}が長すぎます`
            : `${label}は${contactLimits[field]}文字以内で入力してください`;
        case 'invalidChars':
          return `${label}に使えない文字が含まれています`;
        case 'invalidEmail':
          return 'メールアドレスの形式で入力してください（例: name@example.com）';
        case 'invalidPhone':
          return '電話番号は数字とハイフンで入力してください（例: 046-833-6990）';
        case 'phoneDigits':
          return '電話番号の桁数を確かめてください（市外局番から入力してください）';
      }
    },
    failures: {
      unverified:
        '送信を受け付けられませんでした。JavaScript を有効にして、ページを開き直してからもう一度お試しください。',
      delivery: '送信できませんでした。時間をおいてもう一度お試しください。',
    },
    sent: {
      title: '送信しました',
      body: 'お問い合わせありがとうございます。担当者からメールまたはお電話でご連絡します。確認のメールはお送りしていません。',
      followUp: ({ phone }) => <>数日たっても連絡がないときは、お電話（{phone}）でお問い合わせください。</>,
    },
    noscript:
      'このフォームは JavaScript を使います。JavaScript が無効のときは、下のメールアドレスかお電話でお問い合わせください。',
    summary: (count) => `入力内容を確かめてください（${count}件）`,
    summaryItem: (label, message) => `${label}: ${message}`,
    fallback: ({ email, phone }) => (
      <>
        続けて送れないときは、メール（{email}）かお電話（{phone}）でお問い合わせください。
      </>
    ),
    allRequired: 'すべての項目にご記入ください。',
    honeypot: 'ホームページ（入力しないでください）',
    privacy: 'ご入力いただいた内容は、お問い合わせへの回答にだけ使います。',
    recaptcha: ({ privacyPolicy, terms }) => (
      <>
        このフォームは reCAPTCHA で自動送信を防いでいます。Google の{privacyPolicy}と{terms}が適用されます。
      </>
    ),
    privacyPolicy: 'プライバシーポリシー',
    terms: '利用規約',
    newTab: '（新しいタブで開きます）',
    submit: '送信する',
    sending: '送信しています…',
  },
  en: {
    fields: {
      name: { label: 'Name' },
      email: { label: 'Email address' },
      phone: {
        label: 'Phone number',
        hint: 'A number we can reach during the day. From outside Japan, include the country code (e.g. +81 90-1234-5678)',
      },
      message: {
        label: 'Message',
        hint: `For a group visit or the beam rifle experience, please include the date and the number of people (up to ${contactLimits.message.toLocaleString(intlLocales.en)} characters)`,
      },
    },
    error: (field, code) => {
      const label = text.en.fields[field].label.toLowerCase();
      switch (code) {
        case 'required':
          return `Enter your ${label}`;
        case 'tooLong':
          return field === 'email' || field === 'phone'
            ? `This ${label} is too long`
            : `Keep your ${label} to ${contactLimits[field].toLocaleString(intlLocales.en)} characters or fewer`;
        case 'invalidChars':
          return `Your ${label} contains characters that cannot be used`;
        case 'invalidEmail':
          return 'Enter an email address like name@example.com';
        case 'invalidPhone':
          return 'Use only digits and hyphens, with + before a country code (e.g. +81 46-833-6990)';
        case 'phoneDigits':
          return 'Check the number of digits. Include the area code, or the country code from outside Japan';
      }
    },
    failures: {
      unverified: 'We could not accept your message. Turn on JavaScript, reload the page and try again.',
      delivery: 'Your message could not be sent. Please try again later.',
    },
    sent: {
      title: 'Message sent',
      body: 'Thank you for contacting us. We will reply by email or phone. We do not send a confirmation email.',
      followUp: ({ phone }) => <>If you have not heard from us within a few days, please call {phone}.</>,
    },
    noscript: 'This form needs JavaScript. If JavaScript is turned off, please contact us by email or phone below.',
    summary: (count) => `Please check your entries (${count} ${count === 1 ? 'problem' : 'problems'})`,
    summaryItem: (label, message) => `${label}: ${message}`,
    fallback: ({ email, phone }) => (
      <>
        If it still does not go through, contact us by email ({email}) or phone ({phone}).
      </>
    ),
    allRequired: 'All fields are required.',
    honeypot: 'Website (leave this blank)',
    privacy: 'We use what you enter only to reply to your inquiry.',
    recaptcha: ({ privacyPolicy, terms }) => (
      <>
        This site is protected by reCAPTCHA and the Google {privacyPolicy} and {terms} apply.
      </>
    ),
    privacyPolicy: 'Privacy Policy',
    terms: 'Terms of Service',
    newTab: ' (opens in a new tab)',
    submit: 'Send',
    sending: 'Sending…',
  },
};

/** 上端に残るページ切り替えの帯に隠れないよう、移動先の上に余白を取る（入力欄は上の項目名まで見せる） */
const scrollTarget = 'scroll-mt-20 focus:outline-none';

const inputClass =
  'mt-1.5 block w-full scroll-mt-28 rounded-sm border border-stone-400 bg-white px-3 py-2.5 text-base text-stone-900 focus-visible:border-range-700 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:outline-none aria-invalid:border-red-700';

/** 誤り・失敗のときに入力欄へ戻す値 */
function restoredValues(state: ContactFormState): Partial<ContactValues> {
  return state.status === 'invalid' || state.status === 'failed' ? state.values : {};
}

/**
 * 射撃場のお問い合わせフォーム
 *
 * 送信の前にブラウザで入力を確かめ、誤りは欄の下と一覧の両方に文字で示す（一覧に移り、各欄へのリンクを置く）。
 * サーバーでも同じ規則で確かめる。JavaScript が無効なときは受け付けない（自動送信を防ぐため）。
 */
export function ContactForm({ locale, action, recaptchaSiteKey }: ContactFormProps) {
  const t = text[locale];
  const [state, formAction, isPending] = useActionState(action, initialContactFormState);
  const [clientErrors, setClientErrors] = useState<ContactFieldErrors | null>(null);
  const [clientFailure, setClientFailure] = useState<ContactFailure | null>(null);
  const [preparing, setPreparing] = useState(false);

  const mountedAt = useRef<number | null>(null);
  const elapsedInput = useRef<HTMLInputElement>(null);
  const tokenInput = useRef<HTMLInputElement>(null);
  /** reCAPTCHA のトークンを入れて送り直すところ（次の submit はそのまま送る） */
  const tokenReady = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  // 送信の結果が変わったら、結果の文に移る（読み上げで結果が分かるように）
  useEffect(() => {
    if (state.status === 'sent') sentRef.current?.focus();
    else if (state.status === 'invalid') summaryRef.current?.focus();
    else if (state.status === 'failed') failureRef.current?.focus();
  }, [state]);
  useEffect(() => {
    if (clientErrors) summaryRef.current?.focus();
  }, [clientErrors]);
  useEffect(() => {
    if (clientFailure) failureRef.current?.focus();
  }, [clientFailure]);

  if (state.status === 'sent') {
    return (
      <div ref={sentRef} tabIndex={-1} className={cn(scrollTarget, 'border-range-700 border-l-4 bg-white py-1 pl-4')}>
        <p className="text-range-800 text-lg font-bold">{t.sent.title}</p>
        <p className="mt-2 leading-relaxed">{t.sent.body}</p>
        <p className="mt-2 text-sm leading-relaxed text-stone-700">
          {t.sent.followUp({
            phone: (
              <a href={`tel:${shootingRange.telephone}`} className={cn(inlineLink, 'whitespace-nowrap')}>
                {shootingRange.telephone}
              </a>
            ),
          })}
        </p>
      </div>
    );
  }

  const errors = clientErrors ?? (state.status === 'invalid' ? state.errors : {});
  const errorEntries = fields.filter((field) => errors[field.name]);
  const failure = clientFailure ?? (state.status === 'failed' ? state.reason : null);
  const values = restoredValues(state);
  const busy = isPending || preparing;

  function handleSubmit(event: ReactSubmitEvent<HTMLFormElement>) {
    // reCAPTCHA のトークンを入れて送り直したもの。そのまま送る
    if (tokenReady.current) {
      tokenReady.current = false;
      return;
    }

    const form = event.currentTarget;
    setClientFailure(null);
    const result = validateContact(readContactValues(new FormData(form)));
    if (!result.success) {
      event.preventDefault();
      setClientErrors(result.errors);
      return;
    }
    setClientErrors(null);
    if (elapsedInput.current && mountedAt.current !== null) {
      elapsedInput.current.value = String(Date.now() - mountedAt.current);
    }
    if (!recaptchaSiteKey) return;

    // トークンを受け取ってから送り直す
    event.preventDefault();
    const { submitter } = event.nativeEvent;
    setPreparing(true);
    getRecaptchaToken(recaptchaSiteKey, recaptchaAction)
      .then((token) => {
        if (tokenInput.current) tokenInput.current.value = token;
        tokenReady.current = true;
        form.requestSubmit(submitter);
      })
      .catch(() => setClientFailure('unverified'))
      .finally(() => setPreparing(false));
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      // フォームに触れたら reCAPTCHA を読み始める（ページを開いた時点では読まない）
      onFocus={recaptchaSiteKey ? () => void loadRecaptcha(recaptchaSiteKey).catch(() => undefined) : undefined}
      noValidate
      aria-busy={busy}
      className="space-y-6"
    >
      <noscript>
        <p className="border-l-4 border-red-700 pl-4 leading-relaxed text-red-800">{t.noscript}</p>
      </noscript>

      {errorEntries.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} className={cn(scrollTarget, 'border-l-4 border-red-700 py-1 pl-4')}>
          <p className="font-bold text-red-800">{t.summary(errorEntries.length)}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {errorEntries.map((field) => (
              <li key={field.name}>
                <a href={`#${fieldId(field.name)}`} className={inlineLink}>
                  {t.summaryItem(t.fields[field.name].label, t.error(field.name, errors[field.name]!))}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {failure && (
        <div
          ref={failureRef}
          tabIndex={-1}
          role="alert"
          className={cn(scrollTarget, 'border-l-4 border-red-700 py-1 pl-4 leading-relaxed')}
        >
          <p className="font-bold text-red-800">{t.failures[failure]}</p>
          <p className="mt-1 text-sm text-stone-800">
            {t.fallback({
              email: (
                <a href={`mailto:${shootingRange.email}`} className={cn(inlineLink, 'break-all')}>
                  {shootingRange.email}
                </a>
              ),
              phone: (
                <a href={`tel:${shootingRange.telephone}`} className={cn(inlineLink, 'whitespace-nowrap')}>
                  {shootingRange.telephone}
                </a>
              ),
            })}
          </p>
        </div>
      )}

      <p className="text-sm text-stone-700">{t.allRequired}</p>

      {fields.map((field) => {
        const id = fieldId(field.name);
        const { label, hint } = t.fields[field.name];
        const errorCode = errors[field.name];
        const error = errorCode && t.error(field.name, errorCode);
        const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
        const common = {
          id,
          name: field.name,
          required: true,
          maxLength: contactLimits[field.name],
          defaultValue: values[field.name],
          'aria-invalid': error ? true : undefined,
          'aria-describedby': describedBy,
          className: inputClass,
        };
        return (
          <div key={field.name}>
            <label htmlFor={id} className="font-bold text-stone-900">
              {label}
            </label>
            {hint && (
              <p id={`${id}-hint`} className="mt-0.5 text-sm text-stone-700">
                {hint}
              </p>
            )}
            {field.type === 'textarea' ? (
              <textarea {...common} rows={8} />
            ) : (
              <input
                {...common}
                type={field.type}
                autoComplete={field.autoComplete}
                {...(field.type !== 'text' && { spellCheck: false, autoCapitalize: 'none' })}
              />
            )}
            {error && (
              <p id={`${id}-error`} className="mt-1 text-sm font-bold text-red-700">
                {error}
              </p>
            )}
          </div>
        );
      })}

      {/* 人には見えない入力欄。自動送信のプログラムだけが書き込むので、値があれば受け付けない */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">{t.honeypot}</label>
        <input id="contact-website" type="text" name={contactGuardFields.honeypot} tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={elapsedInput} type="hidden" name={contactGuardFields.elapsedMs} />
      <input ref={tokenInput} type="hidden" name={contactGuardFields.recaptchaToken} />

      <div className="space-y-2 text-sm leading-relaxed text-stone-700">
        <p>{t.privacy}</p>
        {recaptchaSiteKey && (
          <p>
            {t.recaptcha({
              privacyPolicy: (
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inlineLink}
                >
                  {t.privacyPolicy}
                  <span className="sr-only">{t.newTab}</span>
                </a>
              ),
              terms: (
                <a
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inlineLink}
                >
                  {t.terms}
                  <span className="sr-only">{t.newTab}</span>
                </a>
              ),
            })}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={busy}
        className={cn(primaryAction, 'w-full disabled:opacity-60 sm:w-auto sm:px-10')}
      >
        {busy ? t.sending : t.submit}
      </button>
    </form>
  );
}
