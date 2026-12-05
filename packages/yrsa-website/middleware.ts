import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Security headers middleware
 *
 * Adds essential security headers to all responses:
 * - CSP: Prevent XSS and injection attacks
 * - HSTS: Force HTTPS
 * - X-Frame-Options: Prevent clickjacking
 * - X-Content-Type-Options: Prevent MIME sniffing
 * - Referrer-Policy: Control referrer information
 * - Permissions-Policy: Restrict browser features
 */
export function middleware(_request: NextRequest) {
  const response = NextResponse.next();

  // Content Security Policy
  // Note: 'unsafe-inline' is needed for Tailwind CSS and inline styles
  // In production, consider using nonces for stricter CSP
  // 'unsafe-eval' は開発サーバー（React の開発用の機能が eval を使う）だけに付ける。本番のビルドの JavaScript は eval も
  // new Function も使わない（2026-12-07 に .next/static を検索して確認）ので、本番では外して、文字列からのコードの実行を止める
  const evalSource = process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'";
  const cspDirectives = [
    "default-src 'self'",
    // reCAPTCHA（射撃場のお問い合わせフォーム）は www.google.com・www.gstatic.com の /recaptcha/ から読み、
    // トークンを作るときに www.google.com/recaptcha/ へ通信する（connect-src）
    `script-src 'self' 'unsafe-inline'${evalSource} https://www.googletagmanager.com https://www.google-analytics.com https://apis.google.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https: http:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://www.google-analytics.com https://www.googleapis.com https://content.googleapis.com https://www.google.com/recaptcha/",
    "frame-src 'self' https://calendar.google.com https://www.google.com https://recaptcha.google.com/recaptcha/",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ];

  response.headers.set('Content-Security-Policy', cspDirectives.join('; '));

  // HTTP Strict Transport Security
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');

  // Control referrer information
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Restrict browser features
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');

  // Remove X-Powered-By header (Next.js does this by default)
  response.headers.delete('X-Powered-By');

  return response;
}

// Apply middleware to all routes except static files and API
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images/ (public images)
     * - *.svg, *.png, *.jpg, etc. (static assets)
     */
    '/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
