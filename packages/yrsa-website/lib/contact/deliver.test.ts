import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { siteConfig } from '@/lib/config';
import { shootingRange } from '@/lib/shooting-range';

import {
  contactMailBody,
  contactMailSubject,
  contactPageUrl,
  contactSlackText,
  formatReceivedAt,
  postContactToSlack,
  sendContactMail,
  sendContactMailViaRelay,
  verifyRecaptcha,
} from './deliver';

const { createTransport, sendMail } = vi.hoisted(() => {
  const sendMail = vi.fn();
  return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});
vi.mock('nodemailer', () => ({ createTransport }));

const inquiry = {
  name: '山田 太郎',
  email: 'taro@example.com',
  phone: '090-1234-5678',
  message: '団体で体験したいです。\n12月20日に10人です。',
};
/** 日本時間の 2026年12月6日 14:03 */
const receivedAt = new Date('2026-12-06T05:03:00Z');

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  return () => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    sendMail.mockReset();
    createTransport.mockClear();
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('formatReceivedAt', () => {
  it('writes the time in Japan', () => {
    expect(formatReceivedAt(receivedAt)).toBe('2026年12月6日 14:03');
  });
});

describe('sendContactMail', () => {
  it('sends the inquiry so that a reply goes straight back to the sender', async () => {
    sendMail.mockResolvedValue({});
    await sendContactMail(
      {
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: 'sender@gmail.com', pass: 'app-password' },
        from: 'sender@gmail.com',
        to: 'range@example.test',
      },
      inquiry,
      receivedAt,
    );

    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: 'sender@gmail.com', pass: 'app-password' },
      }),
    );
    expect(sendMail).toHaveBeenCalledWith({
      from: { name: `${shootingRange.name} お問い合わせフォーム`, address: 'sender@gmail.com' },
      to: 'range@example.test',
      replyTo: { name: inquiry.name, address: inquiry.email },
      subject: '【射撃場お問い合わせ】山田 太郎 様',
      text: contactMailBody(inquiry, receivedAt),
    });
  });

  it('connects without signing in when no account is given', async () => {
    sendMail.mockResolvedValue({});
    await sendContactMail(
      { host: 'localhost', port: 1025, secure: false, from: 'a@example.test', to: 'a@example.test' },
      inquiry,
      receivedAt,
    );
    expect(createTransport).toHaveBeenCalledWith(expect.not.objectContaining({ auth: expect.anything() }));
  });

  it('passes on a failure to send', async () => {
    sendMail.mockRejectedValue(new Error('Invalid login'));
    await expect(
      sendContactMail(
        { host: 'localhost', port: 1025, secure: false, from: 'a@example.test', to: 'a@example.test' },
        inquiry,
        receivedAt,
      ),
    ).rejects.toThrow('Invalid login');
  });
});

describe('contactMailBody', () => {
  it('lists every field, the time received and the form page', () => {
    const body = contactMailBody(inquiry, receivedAt);
    for (const text of [
      'お名前: 山田 太郎',
      'メールアドレス: taro@example.com',
      '電話番号: 090-1234-5678',
      '受付日時: 2026年12月6日 14:03',
      inquiry.message,
      contactPageUrl(),
    ]) {
      expect(body).toContain(text);
    }
  });

  it('says when the inquiry came from the English page', () => {
    expect(contactMailSubject(inquiry, 'en')).toBe('【射撃場お問い合わせ・英語】山田 太郎 様');
    const body = contactMailBody(inquiry, receivedAt, 'en');
    expect(body).toContain('英語のお問い合わせフォームから');
    expect(body).toContain(`${siteConfig.baseUrl}/en/shooting-range/contact`);
  });
});

describe('contactSlackText', () => {
  it('links the form the inquiry came from', () => {
    expect(contactSlackText(inquiry, receivedAt)).toContain(
      `<${siteConfig.baseUrl}/shooting-range/contact|フォーム>から`,
    );
    expect(contactSlackText(inquiry, receivedAt, 'en')).toContain(
      `<${siteConfig.baseUrl}/en/shooting-range/contact|英語のフォーム>から`,
    );
  });

  it('quotes the message line by line', () => {
    const text = contactSlackText(inquiry, receivedAt);
    expect(text).toContain('*お名前:* 山田 太郎');
    expect(text).toContain('*電話:* 090-1234-5678');
    expect(text).toContain('>団体で体験したいです。\n>12月20日に10人です。');
  });

  it('does not let the sender mention everyone or make links', () => {
    const text = contactSlackText(
      { ...inquiry, name: '<!channel>', message: '<https://spam.example|クリック> & more' },
      receivedAt,
    );
    expect(text).toContain('*お名前:* &lt;!channel&gt;');
    expect(text).toContain('>&lt;https://spam.example|クリック&gt; &amp; more');
    expect(text).not.toContain('<!channel>');
  });
});

describe('sendContactMailViaRelay', () => {
  const relay = { url: 'https://script.google.com/macros/s/AKfy-example/exec', secret: 'shared-secret-1234' };

  it('posts the subject, body and reply address with the secret, but not the recipient', async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: true }));
    await sendContactMailViaRelay(relay, inquiry, receivedAt, 'en');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(relay.url);
    expect(init).toMatchObject({ method: 'POST', redirect: 'follow' });
    const payload = JSON.parse(String(init!.body)) as Record<string, string>;
    expect(payload).toEqual({
      secret: relay.secret,
      subject: contactMailSubject(inquiry, 'en'),
      body: contactMailBody(inquiry, receivedAt, 'en'),
      fromName: `${shootingRange.name} お問い合わせフォーム`,
      replyTo: inquiry.email,
    });
    // 宛先は Apps Script の側で決める（合言葉が漏れても、ほかの宛先へのメールには使えない）
    expect(payload).not.toHaveProperty('to');
  });

  it('fails when the relay refuses the inquiry', async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: false, error: 'forbidden' }));
    await expect(sendContactMailViaRelay(relay, inquiry, receivedAt)).rejects.toThrow(
      'Mail relay refused the inquiry: forbidden',
    );
  });

  it('fails when the web app answers with a page instead of JSON, as it does when it is not public', async () => {
    fetchMock.mockResolvedValue(new Response('<!doctype html><title>Sign in</title>', { status: 200 }));
    await expect(sendContactMailViaRelay(relay, inquiry, receivedAt)).rejects.toThrow('did not answer in JSON');
  });

  it('fails when the relay cannot be reached', async () => {
    fetchMock.mockResolvedValue(new Response('Not Found', { status: 404 }));
    await expect(sendContactMailViaRelay(relay, inquiry, receivedAt)).rejects.toThrow('Mail relay responded with 404');
  });
});

describe('postContactToSlack', () => {
  it('posts the text to the webhook', async () => {
    fetchMock.mockResolvedValue(new Response('ok'));
    await postContactToSlack('https://hooks.slack.com/services/T/B/X', inquiry, receivedAt);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://hooks.slack.com/services/T/B/X',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: contactSlackText(inquiry, receivedAt) }),
      }),
    );
  });

  it('fails when Slack refuses the post', async () => {
    fetchMock.mockResolvedValue(new Response('invalid_token', { status: 403 }));
    await expect(postContactToSlack('https://hooks.slack.com/services/T/B/X', inquiry, receivedAt)).rejects.toThrow(
      'Slack webhook responded with 403',
    );
  });
});

describe('verifyRecaptcha', () => {
  function answer(body: Record<string, unknown>) {
    fetchMock.mockResolvedValue(Response.json(body));
  }

  it('sends the secret and the token to Google', async () => {
    answer({ success: true, score: 0.9, action: 'contact' });
    await expect(verifyRecaptcha('secret', 'token')).resolves.toBe(true);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://www.google.com/recaptcha/api/siteverify');
    expect(String(init?.body)).toBe('secret=secret&response=token');
  });

  it('rejects low scores, other actions and failed checks', async () => {
    answer({ success: true, score: 0.3, action: 'contact' });
    await expect(verifyRecaptcha('secret', 'token')).resolves.toBe(false);
    answer({ success: true, score: 0.9, action: 'login' });
    await expect(verifyRecaptcha('secret', 'token')).resolves.toBe(false);
    answer({ success: false, 'error-codes': ['timeout-or-duplicate'] });
    await expect(verifyRecaptcha('secret', 'token')).resolves.toBe(false);
  });

  it('fails when Google cannot be reached', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 500 }));
    await expect(verifyRecaptcha('secret', 'token')).rejects.toThrow('reCAPTCHA siteverify responded with 500');
  });
});
