import { defaultLocale, type Locale } from '@/lib/i18n';

import { readContactConfig } from './config';
import { postContactToSlack, sendContactMail, sendContactMailViaRelay, verifyRecaptcha } from './deliver';
import { readContactValues, validateContact } from './schema';
import { contactGuardFields, type ContactFormState, minimumElapsedMs } from './state';

/** ログに出す失敗の理由（入力の内容や個人情報は出さない） */
function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

/**
 * お問い合わせフォームの送信を処理する（サーバー アクションから呼ぶ）
 *
 * 1. 人の送信か確かめる: 隠した入力欄が空で、表示から送信まで3秒以上かかり、reCAPTCHA の設定があればその判定を通ったもの
 * 2. 入力を確かめる
 * 3. メールと Slack に同時に送る。少なくとも一方に届けば受け付けたものとする（届かなかった方はログに残す）
 *
 * locale は送信したフォームのページの言語。通知にどの言語のページから届いたかを書き添える。
 */
export async function handleContactSubmission(
  formData: FormData,
  now = new Date(),
  locale: Locale = defaultLocale,
): Promise<ContactFormState> {
  const values = readContactValues(formData);
  const unverified: ContactFormState = { status: 'failed', reason: 'unverified', values };

  if (readField(formData, contactGuardFields.honeypot) !== '') return unverified;
  // JavaScript が動かないと送られない（自動送信のプログラムの多くは JavaScript を動かさない）
  const elapsedMs = Number(readField(formData, contactGuardFields.elapsedMs) || Number.NaN);
  if (!Number.isFinite(elapsedMs) || elapsedMs < minimumElapsedMs) return unverified;

  const result = validateContact(values);
  if (!result.success) return { status: 'invalid', errors: result.errors, values };

  const config = readContactConfig();

  if (config.recaptchaSecret) {
    const token = readField(formData, contactGuardFields.recaptchaToken);
    if (!token) return unverified;
    try {
      if (!(await verifyRecaptcha(config.recaptchaSecret, token))) return unverified;
    } catch (error) {
      console.error(`[contact] reCAPTCHA verification failed: ${describeError(error)}`);
      return unverified;
    }
  }

  const deliveries: { channel: string; send: () => Promise<void> }[] = [];
  if (config.mailRelay) {
    const relay = config.mailRelay;
    deliveries.push({ channel: 'mail relay', send: () => sendContactMailViaRelay(relay, result.data, now, locale) });
  }
  if (config.mail) {
    const mail = config.mail;
    deliveries.push({ channel: 'mail', send: () => sendContactMail(mail, result.data, now, locale) });
  }
  if (config.slackWebhookUrl) {
    const url = config.slackWebhookUrl;
    deliveries.push({ channel: 'Slack', send: () => postContactToSlack(url, result.data, now, locale) });
  }
  if (deliveries.length === 0) {
    console.error(
      '[contact] No delivery channel is configured (set the CONTACT_MAIL_RELAY_*, CONTACT_SMTP_* or CONTACT_SLACK_WEBHOOK_URL)',
    );
    return { status: 'failed', reason: 'delivery', values };
  }

  const outcomes = await Promise.allSettled(deliveries.map((delivery) => delivery.send()));
  outcomes.forEach((outcome, index) => {
    if (outcome.status === 'rejected') {
      console.error(`[contact] Delivery by ${deliveries[index]!.channel} failed: ${describeError(outcome.reason)}`);
    }
  });

  if (outcomes.some((outcome) => outcome.status === 'fulfilled')) return { status: 'sent' };
  return { status: 'failed', reason: 'delivery', values };
}
