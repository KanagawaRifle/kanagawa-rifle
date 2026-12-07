// 手元の next start（HTTP/1.1・gzip）の前に置く、HTTP/2 と Brotli（品質4。Vercel と同じ程度）の TLS のプロキシ
//
// 使い方: node scripts/quality-h2-proxy.mjs <受ける番号> <next start の番号>   例: node scripts/quality-h2-proxy.mjs 4430 3000
// next start のままでは、写真とスクリプトが6本の接続を取り合い、LCP が本番より遅く出る。応答は覚えておき、2回目からはすぐ返す
// （CDN と同じ。ページを作り直したら、このプロキシも起動し直す）。証明書は openssl で自己署名のものを作るので、Lighthouse・Playwright は
// 証明書の誤りを無視して開く（quality-lighthouse.mjs の --insecure）。
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import http from 'node:http';
import http2 from 'node:http2';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import zlib from 'node:zlib';

const [listen, upstream] = process.argv.slice(2).map(Number);
if (!listen || !upstream) {
  console.error('usage: node scripts/quality-h2-proxy.mjs <listen-port> <next-start-port>');
  process.exit(1);
}
const work = mkdtempSync(join(tmpdir(), 'range-h2-proxy-'));
execFileSync(
  'openssl',
  [
    'req',
    '-x509',
    '-newkey',
    'rsa:2048',
    '-nodes',
    '-keyout',
    join(work, 'key.pem'),
    '-out',
    join(work, 'cert.pem'),
    '-days',
    '2',
    '-subj',
    '/CN=localhost',
  ],
  { stdio: 'ignore' },
);

const cache = new Map();
const compressible = /^(text\/|application\/(javascript|json|xml|manifest\+json|rss\+xml|ld\+json)|image\/svg)/;
const dropped = ['connection', 'transfer-encoding', 'keep-alive', 'content-length', 'content-encoding', 'date'];

function fetchUpstream(path, headers) {
  return new Promise((resolve, reject) => {
    const request = http.request(
      {
        host: '127.0.0.1',
        port: upstream,
        path,
        headers: { ...headers, 'accept-encoding': 'identity', host: `localhost:${listen}` },
      },
      (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () =>
          resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }),
        );
      },
    );
    request.on('error', reject);
    request.end();
  });
}

async function respond(request, response) {
  const headers = Object.fromEntries(
    Object.entries(request.headers).filter(
      ([name]) => !name.startsWith(':') && !['accept-encoding', 'connection', 'host'].includes(name),
    ),
  );
  // RSC の要求は Next.js が見るヘッダーで内容が変わるので、それも鍵に入れる
  const key = [
    request.url,
    headers.rsc,
    headers['next-router-state-tree'],
    headers['next-router-prefetch'],
    headers['next-router-segment-prefetch'],
  ].join('|');
  let entry = cache.get(key);
  if (!entry) {
    const upstreamResponse = await fetchUpstream(request.url, headers);
    const out = Object.fromEntries(
      Object.entries(upstreamResponse.headers).filter(([name]) => !dropped.includes(name)),
    );
    let body = upstreamResponse.body;
    if (compressible.test(String(upstreamResponse.headers['content-type'] ?? '')) && body.length > 512) {
      body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } });
      out['content-encoding'] = 'br';
    }
    entry = { status: upstreamResponse.status, headers: out, body };
    if (entry.status === 200 && !String(upstreamResponse.headers['cache-control'] ?? '').includes('no-store'))
      cache.set(key, entry);
  }
  response.writeHead(entry.status, { ...entry.headers, 'content-length': entry.body.length });
  response.end(entry.body);
}

http2
  .createSecureServer(
    { key: readFileSync(join(work, 'key.pem')), cert: readFileSync(join(work, 'cert.pem')), allowHTTP1: true },
    (request, response) => {
      respond(request, response).catch((error) => {
        // 失敗の内容はこの端末にだけ出す。応答には例外の文字を載せず、HTML として読まれないよう文字だけの型にする
        console.error(error);
        response.writeHead(502, { 'content-type': 'text/plain; charset=utf-8', 'x-content-type-options': 'nosniff' });
        response.end('upstream request failed');
      });
    },
  )
  .listen(listen, '127.0.0.1', () => console.log(`https://localhost:${listen} -> http://127.0.0.1:${upstream}`));
