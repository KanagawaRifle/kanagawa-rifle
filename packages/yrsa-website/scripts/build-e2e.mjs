// E2E 用のビルド。検証用の予定表の設定（偽の API キー）で next build し、予定表への要求には e2e/calendar-fixture.mjs の
// 予定で答える（e2e/calendar-preload.mjs）。外部の Google Calendar API には接続せず、public/feed.xml・年間予定の PDF も作り直さない。
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const env = {
  ...process.env,
  NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'validation-only',
  NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'main@example.invalid',
  NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'annual@example.invalid',
  NEXT_PUBLIC_GA_MEASUREMENT_ID: '',
  NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --import ./e2e/calendar-preload.mjs`.trim(),
};
for (const arguments_ of [
  [require.resolve('next/dist/bin/next'), 'build'],
  [require.resolve('tsx/cli'), 'scripts/add-compile-hints.ts'],
]) {
  const result = spawnSync(process.execPath, arguments_, { env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
