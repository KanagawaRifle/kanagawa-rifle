import { afterEach, describe, expect, it, vi } from 'vitest';

import { siteConfig } from '@/lib/config';

import { readContactConfig } from './config';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('readContactConfig', () => {
  it('uses nothing when no delivery channel is configured', () => {
    expect(readContactConfig({})).toEqual({});
    expect(readContactConfig({ CONTACT_SMTP_USER: ' ', CONTACT_SLACK_WEBHOOK_URL: '' })).toEqual({});
  });

  it('sends through Gmail over TLS from the signed-in account to the site address by default', () => {
    const config = readContactConfig({
      CONTACT_SMTP_USER: 'sender@gmail.com',
      CONTACT_SMTP_PASSWORD: 'app-password',
    });
    expect(config.mail).toEqual({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: 'sender@gmail.com', pass: 'app-password' },
      from: 'sender@gmail.com',
      to: siteConfig.email,
    });
  });

  it('sends to a local SMTP server such as Mailpit without signing in', () => {
    const config = readContactConfig({
      CONTACT_SMTP_HOST: 'localhost',
      CONTACT_SMTP_PORT: '1025',
      CONTACT_MAIL_TO: 'range@example.test',
    });
    expect(config.mail).toEqual({
      host: 'localhost',
      port: 1025,
      secure: false,
      from: 'range@example.test',
      to: 'range@example.test',
    });
  });

  it('sends mail through the Apps Script relay instead of SMTP when the relay is set', () => {
    const relay = {
      CONTACT_MAIL_RELAY_URL: 'https://script.google.com/macros/s/AKfy-example/exec',
      CONTACT_MAIL_RELAY_SECRET: 'a-shared-secret-of-enough-length',
    };
    expect(readContactConfig(relay)).toEqual({
      mailRelay: { url: relay.CONTACT_MAIL_RELAY_URL, secret: relay.CONTACT_MAIL_RELAY_SECRET },
    });
    // 同じ問い合わせを2通送らないよう、中継があれば SMTP は使わない
    const both = readContactConfig({
      ...relay,
      CONTACT_SMTP_USER: 'sender@gmail.com',
      CONTACT_SMTP_PASSWORD: 'app-password',
    });
    expect(both.mailRelay).toBeDefined();
    expect(both.mail).toBeUndefined();
  });

  it('accepts only an Apps Script URL with a long enough secret for the relay', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(
      readContactConfig({
        CONTACT_MAIL_RELAY_URL: 'https://relay.example.test/exec',
        CONTACT_MAIL_RELAY_SECRET: 'a-shared-secret-of-enough-length',
      }),
    ).toEqual({});
    expect(
      readContactConfig({
        CONTACT_MAIL_RELAY_URL: 'https://script.google.com/macros/s/AKfy-example/exec',
        CONTACT_MAIL_RELAY_SECRET: 'short',
      }),
    ).toEqual({});
    expect(
      readContactConfig({ CONTACT_MAIL_RELAY_URL: 'https://script.google.com/macros/s/AKfy-example/exec' }),
    ).toEqual({});
    const messages = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(messages).toContain('CONTACT_MAIL_RELAY_URL');
    expect(messages).toContain('CONTACT_MAIL_RELAY_SECRET');
    expect(messages).not.toContain('short');
  });

  it('reads the Slack webhook and the reCAPTCHA secret', () => {
    expect(
      readContactConfig({
        CONTACT_SLACK_WEBHOOK_URL: 'https://hooks.slack.com/services/T000/B000/XXXX',
        RECAPTCHA_SECRET_KEY: 'secret',
      }),
    ).toEqual({ slackWebhookUrl: 'https://hooks.slack.com/services/T000/B000/XXXX', recaptchaSecret: 'secret' });
  });

  it('drops only the misconfigured channel and logs the variable name without its value', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const config = readContactConfig({
      CONTACT_SMTP_USER: 'sender@gmail.com',
      CONTACT_SLACK_WEBHOOK_URL: 'http://hooks.slack.com/services/plain-http',
      RECAPTCHA_SECRET_KEY: 'secret',
    });
    expect(config).toEqual({ recaptchaSecret: 'secret' });
    const messages = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(messages).toContain('CONTACT_SMTP_PASSWORD');
    expect(messages).toContain('CONTACT_SLACK_WEBHOOK_URL');
    expect(messages).not.toContain('plain-http');
  });

  it('rejects a port that is not a number and an address that is not an email', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const config = readContactConfig({
      CONTACT_SMTP_HOST: 'localhost',
      CONTACT_SMTP_PORT: 'smtp',
      CONTACT_MAIL_TO: 'not-an-address',
    });
    expect(config.mail).toMatchObject({ host: 'localhost', port: 465, to: siteConfig.email });
  });
});
