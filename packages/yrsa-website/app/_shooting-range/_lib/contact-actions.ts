'use server';

import type { ContactFormState } from '@/lib/contact/state';
import { handleContactSubmission } from '@/lib/contact/submit';
import { defaultLocale, type Locale, locales } from '@/lib/i18n';

/**
 * お問い合わせフォームの送信（処理の中身は lib/contact/submit.ts）
 *
 * ページの言語は、ページで bind して渡す（submitContact.bind(null, 'en')）。ブラウザから送られてくる値でもあるので、
 * 知らない言語は日本語として扱う。
 */
export async function submitContact(
  locale: Locale,
  _state: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const pageLocale = (locales as readonly string[]).includes(locale) ? locale : defaultLocale;
  return handleContactSubmission(formData, new Date(), pageLocale);
}
