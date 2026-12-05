/**
 * reCAPTCHA v3 をブラウザで読み込み、トークンを受け取る
 *
 * Google のスクリプトは大きく、ページを開いたときに読むと表示が遅くなるので、フォームに触れたときに初めて読む。
 */

interface ReCaptcha {
  ready(callback: () => void): void;
  execute(siteKey: string, options: { action: string }): Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: ReCaptcha;
  }
}

/** スクリプトの読み込みとトークンの発行を待つ上限 */
const timeoutMs = 10_000;

let loading: Promise<void> | undefined;

function withTimeout<T>(promise: Promise<T>, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

/** スクリプトを読み込む（何度呼んでも1度だけ読む。失敗したら次に呼んだときに読み直す） */
export function loadRecaptcha(siteKey: string): Promise<void> {
  loading ??= withTimeout(
    new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
      script.async = true;
      script.addEventListener('load', () => resolve());
      script.addEventListener('error', () => {
        script.remove();
        reject(new Error('reCAPTCHA could not be loaded'));
      });
      document.head.append(script);
    }),
    'reCAPTCHA took too long to load',
  ).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}

/** 送信の直前にトークンを受け取る（トークンは2分で切れるので、送信のたびに受け取る） */
export async function getRecaptchaToken(siteKey: string, action: string): Promise<string> {
  await loadRecaptcha(siteKey);
  const { grecaptcha } = window;
  if (!grecaptcha) throw new Error('reCAPTCHA is not available');
  return withTimeout(
    new Promise<string>((resolve, reject) => {
      grecaptcha.ready(() => {
        grecaptcha.execute(siteKey, { action }).then(resolve, reject);
      });
    }),
    'reCAPTCHA took too long to answer',
  );
}

/** テスト用: 読み込みの状態を戻す */
export function resetRecaptchaForTest() {
  loading = undefined;
}
