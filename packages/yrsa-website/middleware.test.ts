// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { middleware } from './middleware';

afterEach(() => vi.unstubAllEnvs());

function directive(name: string): string {
  const response = middleware(new NextRequest('https://yokosuka.kanagawa-rifle.org/shooting-range'));
  const csp = response.headers.get('content-security-policy') ?? '';
  return csp.split('; ').find((entry) => entry.startsWith(`${name} `)) ?? '';
}

const scriptSrc = () => directive('script-src');

describe('middleware security headers', () => {
  it('does not allow eval in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(scriptSrc()).toBe(
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://apis.google.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/",
    );
  });

  it('allows eval for the development server only', () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect(scriptSrc()).toContain("'unsafe-eval'");
  });

  it('lets reCAPTCHA load its script and frame and reach Google to make a token', () => {
    expect(scriptSrc()).toContain('https://www.google.com/recaptcha/');
    expect(scriptSrc()).toContain('https://www.gstatic.com/recaptcha/');
    expect(directive('frame-src')).toContain('https://www.google.com');
    // トークンを作るときの通信（www.google.com/recaptcha/api2/clr）。許可しないと CSP の違反になる
    expect(directive('connect-src')).toContain('https://www.google.com/recaptcha/');
  });

  it('keeps the other headers', () => {
    const response = middleware(new NextRequest('https://yokosuka.kanagawa-rifle.org/'));
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
  });
});
