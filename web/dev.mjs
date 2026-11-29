// Try the web version on this computer: serves web/www on http://localhost:5180 and runs the arXiv relay
// (relay/worker.js, the same code Cloudflare runs) on http://127.0.0.1:5181.
//   node build.mjs --web --relay=http://127.0.0.1:5181 && node web/dev.mjs
// Node's fetch ignores the Windows proxy: set HTTPS_PROXY (and NODE_USE_ENV_PROXY=1) if arXiv needs it.
import http from 'node:http';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from './relay/worker.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'www');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

// SLOW_RTT=300 SLOW_KBPS=250: a slow phone network, to see how a first visit feels (every response waits the round
// trip, and all of them share the bandwidth)
const RTT = +process.env.SLOW_RTT || 0, BPS = (+process.env.SLOW_KBPS || 0) * 1024;
let budgetAt = Date.now(), budget = 0;
async function send(res, body) {
  if (RTT) await new Promise((r) => setTimeout(r, RTT));
  if (!BPS) return res.end(body);
  for (let at = 0; at < body.length;) {
    const now = Date.now();
    budget = Math.min(BPS / 10, budget + ((now - budgetAt) / 1000) * BPS); budgetAt = now;
    const n = Math.min(body.length - at, Math.floor(budget));
    if (n <= 0) { await new Promise((r) => setTimeout(r, 20)); continue; }
    budget -= n;
    res.write(body.subarray(at, at + n)); at += n;
  }
  res.end();
}
http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  let file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  // compressed like GitHub Pages serves it (text only)
  if (/^(text|application\/(json|manifest))|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
    res.writeHead(200, { 'Content-Type': type, 'Content-Encoding': 'gzip', 'Cache-Control': 'no-store' });
    return send(res, zlib.gzipSync(fs.readFileSync(file)));
  }
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  send(res, fs.readFileSync(file));
}).listen(5180, () => console.log('web version: http://localhost:5180/'));

// the relay, with a stand-in for Cloudflare's cache
const store = new Map();
globalThis.caches = { default: { match: async (r) => store.get(r.url)?.clone(), put: async (r, v) => { store.set(r.url, v); } } };
http.createServer(async (req, res) => {
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  const out = await worker.fetch(new Request(`http://127.0.0.1:5181${req.url}`, { method: req.method, headers }), {}, { waitUntil() {} });
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
}).listen(5181, () => console.log('arXiv relay: http://127.0.0.1:5181/'));
