import { beforeEach, describe, expect, it, vi } from 'vitest';

import { handleContactSubmission } from './submit';

const { postContactToSlack, sendContactMail, sendContactMailViaRelay, verifyRecaptcha } = vi.hoisted(() => ({
  sendContactMail: vi.fn(),
  sendContactMailViaRelay: vi.fn(),
  postContactToSlack: vi.fn(),
  verifyRecaptcha: vi.fn(),
}));
vi.mock('./deliver', () => ({ sendContactMail, sendContactMailViaRelay, postContactToSlack, verifyRecaptcha }));

const values = {
  name: '山田 太郎',
  email: 'taro@example.com',
  phone: '090-1234-5678',
  message: '団体で体験したいです。',
};

const mailEnv = { CONTACT_SMTP_USER: 'sender@gmail.com', CONTACT_SMTP_PASSWORD: 'app-password' };
const slackEnv = { CONTACT_SLACK_WEBHOOK_URL: 'https://hooks.slack.com/services/T/B/X' };

function form(fields: Record<string, string> = {}) {
  const formData = new FormData();
  for (const [key, value] of Object.entries({ ...values, elapsedMs: '15000', website: '', ...fields })) {
    formData.set(key, value);
  }
  return formData;
}

const now = new Date('2026-12-06T05:03:00Z');
let errorLog: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  for (const [key, value] of Object.entries({ ...mailEnv, ...slackEnv })) vi.stubEnv(key, value);
  // 手元の環境変数に左右されないようにする
  for (const key of [
    'CONTACT_MAIL_TO',
    'CONTACT_SMTP_HOST',
    'CONTACT_SMTP_PORT',
    'CONTACT_MAIL_RELAY_URL',
    'CONTACT_MAIL_RELAY_SECRET',
    'RECAPTCHA_SECRET_KEY',
  ])
    vi.stubEnv(key, '');
  sendContactMail.mockResolvedValue(undefined);
  sendContactMailViaRelay.mockResolvedValue(undefined);
  postContactToSlack.mockResolvedValue(undefined);
  verifyRecaptcha.mockResolvedValue(true);
  errorLog = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  return () => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
    errorLog.mockRestore();
  };
});

describe('handleContactSubmission', () => {
  it('delivers the inquiry by mail and to Slack', async () => {
    await expect(handleContactSubmission(form(), now)).resolves.toEqual({ status: 'sent' });
    expect(sendContactMail).toHaveBeenCalledWith(
      expect.objectContaining({ host: 'smtp.gmail.com', from: 'sender@gmail.com' }),
      values,
      now,
      'ja',
    );
    expect(postContactToSlack).toHaveBeenCalledWith(slackEnv.CONTACT_SLACK_WEBHOOK_URL, values, now, 'ja');
    expect(verifyRecaptcha).not.toHaveBeenCalled();
  });

  it('tells the mail and Slack which language page the inquiry came from', async () => {
    await expect(handleContactSubmission(form(), now, 'en')).resolves.toEqual({ status: 'sent' });
    expect(sendContactMail).toHaveBeenCalledWith(expect.anything(), values, now, 'en');
    expect(postContactToSlack).toHaveBeenCalledWith(slackEnv.CONTACT_SLACK_WEBHOOK_URL, values, now, 'en');
  });

  it('returns the errors and the values when the input is incomplete', async () => {
    const result = await handleContactSubmission(form({ phone: '' }), now);
    expect(result).toEqual({
      status: 'invalid',
      errors: { phone: 'required' },
      values: { ...values, phone: '' },
    });
    expect(sendContactMail).not.toHaveBeenCalled();
  });

  it.each([
    ['the hidden field is filled in', { website: 'https://spam.example' }],
    ['JavaScript did not run', { elapsedMs: '' }],
    ['the form was sent too soon after it appeared', { elapsedMs: '1200' }],
    ['the elapsed time is not a number', { elapsedMs: 'soon' }],
  ])('does not accept the inquiry when %s', async (_, fields) => {
    await expect(handleContactSubmission(form(fields), now)).resolves.toEqual({
      status: 'failed',
      reason: 'unverified',
      values,
    });
    expect(sendContactMail).not.toHaveBeenCalled();
    expect(postContactToSlack).not.toHaveBeenCalled();
  });

  describe('with reCAPTCHA', () => {
    beforeEach(() => {
      vi.stubEnv('RECAPTCHA_SECRET_KEY', 'secret');
    });

    it('checks the token before delivering', async () => {
      await expect(handleContactSubmission(form({ recaptchaToken: 'token' }), now)).resolves.toEqual({
        status: 'sent',
      });
      expect(verifyRecaptcha).toHaveBeenCalledWith('secret', 'token');
    });

    it('does not accept the inquiry without a token, with a low score or when the check fails', async () => {
      const unverified = { status: 'failed', reason: 'unverified', values };
      await expect(handleContactSubmission(form(), now)).resolves.toEqual(unverified);

      verifyRecaptcha.mockResolvedValueOnce(false);
      await expect(handleContactSubmission(form({ recaptchaToken: 'token' }), now)).resolves.toEqual(unverified);

      verifyRecaptcha.mockRejectedValueOnce(new Error('network down'));
      await expect(handleContactSubmission(form({ recaptchaToken: 'token' }), now)).resolves.toEqual(unverified);
      expect(errorLog).toHaveBeenCalledWith('[contact] reCAPTCHA verification failed: network down');

      expect(sendContactMail).not.toHaveBeenCalled();
    });
  });

  it('counts the inquiry as received when either channel delivers it, and logs the other', async () => {
    sendContactMail.mockRejectedValueOnce(new Error('Invalid login'));
    await expect(handleContactSubmission(form(), now)).resolves.toEqual({ status: 'sent' });
    expect(errorLog).toHaveBeenCalledWith('[contact] Delivery by mail failed: Invalid login');

    postContactToSlack.mockRejectedValueOnce('timeout');
    await expect(handleContactSubmission(form(), now)).resolves.toEqual({ status: 'sent' });
    expect(errorLog).toHaveBeenCalledWith('[contact] Delivery by Slack failed: timeout');
  });

  it('reports a delivery failure when no channel delivers it', async () => {
    sendContactMail.mockRejectedValueOnce(new Error('Invalid login'));
    postContactToSlack.mockRejectedValueOnce(new Error('Slack webhook responded with 404'));
    await expect(handleContactSubmission(form(), now)).resolves.toEqual({
      status: 'failed',
      reason: 'delivery',
      values,
    });
  });

  it('reports a delivery failure when no channel is configured', async () => {
    vi.unstubAllEnvs();
    for (const key of [...Object.keys(mailEnv), ...Object.keys(slackEnv), 'CONTACT_SMTP_HOST']) vi.stubEnv(key, '');
    await expect(handleContactSubmission(form(), now)).resolves.toEqual({
      status: 'failed',
      reason: 'delivery',
      values,
    });
    expect(errorLog).toHaveBeenCalledWith(expect.stringContaining('No delivery channel is configured'));
  });

  it('sends the mail through the Apps Script relay instead of SMTP when the relay is set', async () => {
    const relay = { url: 'https://script.google.com/macros/s/AKfy-example/exec', secret: 'shared-secret-1234' };
    vi.stubEnv('CONTACT_MAIL_RELAY_URL', relay.url);
    vi.stubEnv('CONTACT_MAIL_RELAY_SECRET', relay.secret);
    await expect(handleContactSubmission(form(), now, 'en')).resolves.toEqual({ status: 'sent' });
    expect(sendContactMailViaRelay).toHaveBeenCalledWith(relay, values, now, 'en');
    expect(sendContactMail).not.toHaveBeenCalled();
    expect(postContactToSlack).toHaveBeenCalledOnce();
  });

  it('uses only the channels that are configured', async () => {
    vi.stubEnv('CONTACT_SLACK_WEBHOOK_URL', '');
    await expect(handleContactSubmission(form(), now)).resolves.toEqual({ status: 'sent' });
    expect(sendContactMail).toHaveBeenCalledOnce();
    expect(postContactToSlack).not.toHaveBeenCalled();
  });
});
