import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ContactFormState } from '@/lib/contact/state';
import { shootingRange } from '@/lib/shooting-range';

import { ContactForm } from './_components/contact-form';
import { resetRecaptchaForTest } from './_lib/recaptcha';

const values = {
  name: '山田 太郎',
  email: 'taro@example.com',
  phone: '090-1234-5678',
  message: '団体で体験したいです。',
};

const labels = { name: 'お名前', email: 'メールアドレス', phone: '電話番号', message: 'お問い合わせ内容' } as const;

type Action = (state: ContactFormState, formData: FormData) => Promise<ContactFormState>;

function fill(input: Partial<typeof values> = values) {
  for (const [field, value] of Object.entries(input)) {
    fireEvent.change(screen.getByLabelText(labels[field as keyof typeof labels]), { target: { value } });
  }
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: '送信する' }));
}

/** 受け取ったフォームの値を記録し、決めた結果を返すアクション */
function mockAction(result: ContactFormState) {
  const received: FormData[] = [];
  const action = vi.fn<Action>(async (_state, formData) => {
    received.push(formData);
    return result;
  });
  return { action, received };
}

const recaptchaScript = () => document.head.querySelector<HTMLScriptElement>('script[src*="recaptcha/api.js"]');

beforeEach(() => {
  // 表示した時刻と送信した時刻（表示から15秒後に送る）
  const now = vi.spyOn(Date, 'now').mockReturnValue(1_000);
  return () => {
    now.mockRestore();
    resetRecaptchaForTest();
    recaptchaScript()?.remove();
    delete window.grecaptcha;
  };
});

function advanceClock() {
  vi.mocked(Date.now).mockReturnValue(16_000);
}

describe('ContactForm', () => {
  it('asks for the four required fields with labels and autofill hints', () => {
    render(<ContactForm locale="ja" action={mockAction({ status: 'sent' }).action} />);
    expect(screen.getByLabelText('お名前')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('メールアドレス')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('電話番号')).toHaveAttribute('type', 'tel');
    expect(screen.getByLabelText('電話番号')).toHaveAccessibleDescription('日中につながる番号（例: 090-1234-5678）');
    expect(screen.getByLabelText('お問い合わせ内容').tagName).toBe('TEXTAREA');
    for (const label of Object.values(labels)) expect(screen.getByLabelText(label)).toBeRequired();
    // 人には見えない入力欄は、読み上げにも Tab キーの移動にも出さない
    expect(screen.queryByRole('textbox', { name: /ホームページ/ })).toBeNull();
    expect(document.querySelector('input[name="website"]')).toHaveAttribute('tabindex', '-1');
    // reCAPTCHA を使わないときは、その説明も出さない
    expect(screen.queryByText(/reCAPTCHA/)).toBeNull();
  });

  it('points out every missing field before sending, in a summary and under each field', async () => {
    const { action } = mockAction({ status: 'sent' });
    render(<ContactForm locale="ja" action={action} />);
    fill({ name: '山田 太郎', email: 'taro@' });
    submit();

    const summary = await screen.findByText('入力内容を確かめてください（3件）');
    await waitFor(() => expect(summary.parentElement).toHaveFocus());
    expect(within(summary.parentElement!).getByRole('link', { name: /^メールアドレス:/ })).toHaveAttribute(
      'href',
      '#contact-email',
    );
    expect(screen.getByLabelText('メールアドレス')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('メールアドレス')).toHaveAccessibleDescription(
      'メールアドレスの形式で入力してください（例: name@example.com）',
    );
    expect(screen.getByLabelText('お名前')).not.toHaveAttribute('aria-invalid');
    expect(action).not.toHaveBeenCalled();
  });

  it('sends the fields with the time since the form appeared and then thanks the sender', async () => {
    const { action, received } = mockAction({ status: 'sent' });
    render(<ContactForm locale="ja" action={action} />);
    fill();
    advanceClock();
    submit();

    const thanks = await screen.findByText('送信しました');
    await waitFor(() => expect(thanks.parentElement).toHaveFocus());
    expect(screen.queryByRole('button', { name: '送信する' })).toBeNull();
    expect(screen.getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );

    const formData = received[0]!;
    expect(Object.fromEntries(formData)).toEqual({
      ...values,
      website: '',
      elapsedMs: '15000',
      recaptchaToken: '',
    });
  });

  it('keeps the input and offers mail and phone when the inquiry could not be delivered', async () => {
    const { action } = mockAction({ status: 'failed', reason: 'delivery', values });
    render(<ContactForm locale="ja" action={action} />);
    fill();
    advanceClock();
    submit();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('送信できませんでした。時間をおいてもう一度お試しください。');
    expect(within(alert).getByRole('link', { name: shootingRange.email })).toHaveAttribute(
      'href',
      `mailto:${shootingRange.email}`,
    );
    expect(within(alert).getByRole('link', { name: shootingRange.telephone })).toBeVisible();
    await waitFor(() => expect(alert).toHaveFocus());
    expect(screen.getByLabelText('お問い合わせ内容')).toHaveValue(values.message);
  });

  it('shows the errors the server found', async () => {
    const { action } = mockAction({
      status: 'invalid',
      errors: { phone: 'phoneDigits' },
      values,
    });
    render(<ContactForm locale="ja" action={action} />);
    fill();
    advanceClock();
    submit();

    expect(await screen.findByText('入力内容を確かめてください（1件）')).toBeVisible();
    expect(screen.getByLabelText('電話番号')).toHaveAttribute('aria-invalid', 'true');
    // サーバーは誤りの種類だけを返し、フォームがページの言語の文にする
    expect(screen.getByText('電話番号の桁数を確かめてください（市外局番から入力してください）')).toBeVisible();
    expect(screen.getByLabelText('電話番号')).toHaveValue(values.phone);
  });

  it('explains what to do when the sender could not be verified', async () => {
    const { action } = mockAction({ status: 'failed', reason: 'unverified', values });
    render(<ContactForm locale="ja" action={action} />);
    fill();
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('JavaScript を有効にして');
  });

  describe('with reCAPTCHA', () => {
    const siteKey = 'site-key';

    function loadScript(execute = vi.fn(async () => 'token-1')) {
      window.grecaptcha = { ready: (callback) => callback(), execute };
      recaptchaScript()!.dispatchEvent(new Event('load'));
      return execute;
    }

    it('loads Google’s script only after the form is touched and credits Google', () => {
      render(<ContactForm locale="ja" action={mockAction({ status: 'sent' }).action} recaptchaSiteKey={siteKey} />);
      expect(recaptchaScript()).toBeNull();
      fireEvent.focus(screen.getByLabelText('お名前'));
      expect(recaptchaScript()).toHaveAttribute('src', 'https://www.google.com/recaptcha/api.js?render=site-key');
      expect(screen.getByRole('link', { name: /プライバシーポリシー/ })).toHaveAttribute(
        'href',
        'https://policies.google.com/privacy',
      );
      expect(screen.getByRole('link', { name: /利用規約/ })).toHaveAttribute(
        'href',
        'https://policies.google.com/terms',
      );
    });

    it('adds a fresh token to the inquiry', async () => {
      const { action, received } = mockAction({ status: 'sent' });
      render(<ContactForm locale="ja" action={action} recaptchaSiteKey={siteKey} />);
      fireEvent.focus(screen.getByLabelText('お名前'));
      const execute = loadScript();
      fill();
      advanceClock();
      submit();

      expect(await screen.findByText('送信しました')).toBeVisible();
      expect(execute).toHaveBeenCalledWith(siteKey, { action: 'contact' });
      expect(received[0]!.get('recaptchaToken')).toBe('token-1');
      expect(received[0]!.get('elapsedMs')).toBe('15000');
    });

    it('does not send when Google’s script cannot be loaded', async () => {
      const { action } = mockAction({ status: 'sent' });
      render(<ContactForm locale="ja" action={action} recaptchaSiteKey={siteKey} />);
      fill();
      submit();
      recaptchaScript()!.dispatchEvent(new Event('error'));

      expect(await screen.findByRole('alert')).toHaveTextContent('送信を受け付けられませんでした');
      expect(action).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: '送信する' })).toBeEnabled();
    });
  });
});

describe('ContactForm in English', () => {
  const englishLabels = { name: 'Name', email: 'Email address', phone: 'Phone number', message: 'Message' } as const;

  function fillInEnglish() {
    for (const [field, label] of Object.entries(englishLabels)) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: values[field as keyof typeof values] } });
    }
  }

  it('labels the fields and points out the mistakes in English', async () => {
    const { action } = mockAction({ status: 'sent' });
    render(<ContactForm locale="en" action={action} />);
    for (const label of Object.values(englishLabels)) expect(screen.getByLabelText(label)).toBeRequired();
    expect(screen.getByText('All fields are required.')).toBeVisible();
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'taro@' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Please check your entries (4 problems)')).toBeVisible();
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Enter your name');
    expect(screen.getByLabelText('Email address')).toHaveAccessibleDescription(
      'Enter an email address like name@example.com',
    );
    expect(screen.getByRole('link', { name: 'Message: Enter your message' })).toHaveAttribute(
      'href',
      '#contact-message',
    );
    expect(action).not.toHaveBeenCalled();
  });

  it('turns the errors the server found into English', async () => {
    const { action } = mockAction({ status: 'invalid', errors: { phone: 'phoneDigits' }, values });
    render(<ContactForm locale="en" action={action} />);
    fillInEnglish();
    advanceClock();
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Please check your entries (1 problem)')).toBeVisible();
    expect(
      screen.getByText('Check the number of digits. Include the area code, or the country code from outside Japan'),
    ).toBeVisible();
  });

  it('thanks the sender in English', async () => {
    const { action } = mockAction({ status: 'sent' });
    render(<ContactForm locale="en" action={action} />);
    fillInEnglish();
    advanceClock();
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Message sent')).toBeVisible();
    expect(screen.getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
  });
});
