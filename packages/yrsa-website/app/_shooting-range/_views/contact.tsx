import Link from 'next/link';

import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';
import { shootingRange } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { ContactForm } from '../_components/contact-form';
import { JsonLd } from '../_components/json-ld';
import { headPhotos, RangeHeader } from '../_components/range-header';
import { PhotoCredits } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { submitContact } from '../_lib/contact-actions';
import { createRangeMetadata, rangePageJsonLd } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, noteList, pageContainer, sectionStack } from '../_lib/styles';

type NoteLinks = Record<'calendar' | 'guide' | 'beamRifle', (label: string) => React.ReactNode>;

/**
 * お問い合わせのページの文（言語ごと）
 *
 * ページ切り替えには出さず、各ページの下の「射撃場へのお問い合わせ」から開く（rangeSubPages）。
 */
const text = {
  ja: {
    title: 'お問い合わせ【くりはま花の国エアライフル射撃場】',
    description: `${rangeInfo.ja.name}（神奈川県横須賀市）へのお問い合わせフォーム。団体利用・ビームライフル体験・大会など、射撃場のご利用についてのご質問を受け付けます。`,
    ogImage: { title: 'お問い合わせ', subtitle: rangeInfo.ja.name },
    form: 'お問い合わせフォーム',
    reply: '担当者から、メールまたはお電話でお返事します。数日かかることがあります。',
    urgent: (phone: React.ReactNode) => (
      <>
        当日のご利用など、お急ぎのときはお電話（{phone}、{rangeInfo.ja.hours.open}）でお問い合わせください。
      </>
    ),
    seeAlso: (link: NoteLinks) => (
      <>
        日ごとの一般練習・ビーム体験の可否は{link.calendar('利用カレンダー')}に、よくある質問は
        {link.guide('利用案内')}と{link.beamRifle('ビームライフル体験')}のページに載せています。
      </>
    ),
  },
  en: {
    title: 'Contact | Kurihama Flower Park Air Rifle Range',
    description: `Contact form for the ${rangeInfo.en.name} in Yokosuka, Kanagawa. Ask about group visits, the beam rifle experience, competitions and anything else about using the range.`,
    ogImage: { title: 'Contact', subtitle: rangeInfo.en.name },
    form: 'Contact form',
    reply: 'We will reply by email or phone. It may take a few days.',
    urgent: (phone: React.ReactNode) => (
      <>
        For anything urgent, such as a visit today, please call {phone} ({rangeInfo.en.hours.open}).
      </>
    ),
    seeAlso: (link: NoteLinks) => (
      <>
        To see whether practice and the beam rifle are available on a given day, check the{' '}
        {link.calendar('range calendar')}. Common questions are answered on the {link.guide('Guide & Fees')} and{' '}
        {link.beamRifle('Beam Rifle')} pages.
      </>
    ),
  },
} satisfies Record<Locale, unknown>;

export function contactMetadata(locale: Locale) {
  const t = text[locale];
  return createRangeMetadata({
    locale,
    page: 'contact',
    title: t.title,
    description: t.description,
    ogImage: t.ogImage,
  });
}

export function ContactView({ locale }: { locale: Locale }) {
  const t = text[locale];
  const pages = rangePages[locale];
  const pageLink = (href: string) =>
    function PageLink(label: string) {
      return (
        <Link href={href} className={inlineLink}>
          {label}
        </Link>
      );
    };
  return (
    <>
      <JsonLd
        data={rangePageJsonLd({
          locale,
          page: 'contact',
          name: t.title,
          description: t.description,
          type: 'ContactPage',
        })}
      />
      <RangeHeader locale={locale} current="contact" />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="form" title={t.form}>
          <div className="max-w-2xl">
            <ul className={cn(noteList, 'mt-0 mb-8')}>
              <li>{t.reply}</li>
              <li>
                {t.urgent(
                  <a href={`tel:${shootingRange.telephone}`} className={cn(inlineLink, 'whitespace-nowrap')}>
                    {shootingRange.telephone}
                  </a>,
                )}
              </li>
              <li>
                {t.seeAlso({
                  calendar: pageLink(`${pages.overview.href}#days`),
                  guide: pageLink(`${pages.guide.href}#faq`),
                  beamRifle: pageLink(`${pages.beamRifle.href}#faq`),
                })}
              </li>
            </ul>
            <ContactForm
              locale={locale}
              action={submitContact.bind(null, locale)}
              recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || undefined}
            />
          </div>
        </RangeSection>

        <PhotoCredits locale={locale} photos={[headPhotos.contact.photo]} />
      </div>
    </>
  );
}
