// cspell:ignore ｔａｒｏ ｅｘａｍｐｌｅ
import { describe, expect, it } from 'vitest';

import { contactLimits, readContactValues, validateContact } from './schema';

const valid = {
  name: '山田 太郎',
  email: 'taro@example.com',
  phone: '090-1234-5678',
  message: '団体で体験したいです。\n12月20日に10人です。',
};

describe('validateContact', () => {
  it('accepts a complete inquiry and trims the surrounding spaces', () => {
    const result = validateContact({ ...valid, name: '  山田 太郎 ', message: `\n${valid.message}\n` });
    expect(result).toEqual({ success: true, data: valid });
  });

  // 誤りは文ではなく種類で返す（フォームがページの言語の文にする）
  it('asks for every field', () => {
    const result = validateContact({ name: ' ', email: '', phone: '', message: '\n' });
    expect(result).toEqual({
      success: false,
      errors: { name: 'required', email: 'required', phone: 'required', message: 'required' },
    });
  });

  it('accepts an email address and a phone number typed in full-width characters', () => {
    const result = validateContact({
      ...valid,
      email: 'ｔａｒｏ＠ｅｘａｍｐｌｅ．ｃｏｍ',
      phone: '０９０－１２３４－５６７８',
    });
    expect(result).toMatchObject({ success: true, data: { email: 'taro@example.com', phone: '090-1234-5678' } });
  });

  it('accepts landline, international and bracketed phone numbers', () => {
    for (const phone of ['046-833-6990', '0468336990', '+81 46-833-6990', '(046) 833-6990']) {
      expect(validateContact({ ...valid, phone }).success, phone).toBe(true);
    }
  });

  it('rejects malformed email addresses and phone numbers', () => {
    expect(validateContact({ ...valid, email: 'taro@' })).toMatchObject({
      success: false,
      errors: { email: 'invalidEmail' },
    });
    expect(validateContact({ ...valid, phone: '090-1234-567a' })).toMatchObject({
      success: false,
      errors: { phone: 'invalidPhone' },
    });
    expect(validateContact({ ...valid, phone: '833-6990' })).toMatchObject({
      success: false,
      errors: { phone: 'phoneDigits' },
    });
  });

  it('keeps line breaks out of the fields that go into the mail headers', () => {
    expect(validateContact({ ...valid, name: '山田\r\nBcc: someone@example.com' })).toMatchObject({
      success: false,
      errors: { name: 'invalidChars' },
    });
    expect(validateContact({ ...valid, email: 'taro@example.com\nBcc: x@example.com' }).success).toBe(false);
  });

  it('allows line breaks and tabs in the message but no other control characters', () => {
    expect(validateContact({ ...valid, message: '1行目\r\n2行目\t続き' }).success).toBe(true);
    expect(validateContact({ ...valid, message: 'ベル\u0007' })).toMatchObject({
      success: false,
      errors: { message: 'invalidChars' },
    });
  });

  it('limits the length of each field', () => {
    const result = validateContact({
      name: 'あ'.repeat(contactLimits.name + 1),
      email: `${'a'.repeat(contactLimits.email)}@example.com`,
      phone: '0'.repeat(contactLimits.phone + 1),
      message: 'あ'.repeat(contactLimits.message + 1),
    });
    expect(result).toMatchObject({
      success: false,
      errors: { name: 'tooLong', email: 'tooLong', phone: 'tooLong', message: 'tooLong' },
    });
  });
});

describe('readContactValues', () => {
  it('reads the four fields and treats missing ones and files as empty', () => {
    const formData = new FormData();
    formData.set('name', valid.name);
    formData.set('email', new Blob(['x']));
    expect(readContactValues(formData)).toEqual({ name: valid.name, email: '', phone: '', message: '' });
  });
});
