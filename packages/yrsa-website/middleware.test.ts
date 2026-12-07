// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { middleware } from './middleware';

afterEach(() => vi.unstubAllEnvs());

function scriptSrc(): string {
  const response = middleware(new NextRequest('https://yokosuka.kanagawa-rifle.org/shooting-range'));
  const csp = response.headers.get('content-security-policy') ?? '';
  return csp.split('; ').find((directive) => directive.startsWith('script-src')) ?? '';
}

describe('middleware security headers', () => {
  it('does not allow eval in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(scriptSrc()).toBe(
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://apis.google.com",
    );
  });

  it('allows eval for the development server only', () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect(scriptSrc()).toContain("'unsafe-eval'");
  });

  it('keeps the other headers', () => {
    const response = middleware(new NextRequest('https://yokosuka.kanagawa-rifle.org/'));
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
  });
});
