/**
 * E2E のビルド・サーバーで、Google Calendar API への要求に calendar-fixture.mjs の予定表で答える
 *
 * NODE_OPTIONS="--import ./e2e/calendar-preload.mjs" で読み込む（package.json の test:e2e）。サーバーで作るお知らせの一覧
 * （lib/range-notice-snapshot.ts）を、外部に接続せずに確かめるため。ほかの要求はそのまま通す。
 */
import { calendarResponse } from './calendar-fixture.mjs';

const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith('https://www.googleapis.com/calendar/')) {
    return new Response(JSON.stringify(calendarResponse(url)), {
      status: 200,
      headers: { 'content-type': 'application/json', date: new Date().toUTCString() },
    });
  }
  return originalFetch(input, init);
};
