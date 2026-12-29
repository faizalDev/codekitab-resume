// CodeKitab resume builder (resume.codekitab.com).
// Serves pages and the live book list. Resumes are made in the visitor's browser and never reach this server.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { homePage, samplePage, guidePage } from './views/pages.js';
import { GUIDES, UPDATED } from './shared/guides.js';
import { PAGES } from './shared/pages.js';
import { SAMPLES } from './shared/samples.js';
import { bookFor } from './shared/skills.js';
import { layout } from './shared/layout.js';
import { pageSvg } from './shared/svg.js';
import * as stats from './stats.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.join(ROOT, 'public');
const PORT = +(process.env.PORT || 3000);
const SITE = process.env.SITE_URL || 'https://resume.codekitab.com';
const STORE = process.env.STORE_URL || 'https://www.codekitab.com';
const log = (...a) => console.log(new Date().toISOString(), ...a);

// ---------- books from the Shopify store, refreshed hourly; the seed file covers a store outage ----------
let books = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/books-seed.json'), 'utf8')).map(toBook);
let nextRefresh = 0;
function toBook(b) { return { handle: b.handle, title: b.title, price: b.price, mrp: b.mrp, image: b.image, url: `${STORE}/products/${b.handle}` }; }
async function refreshBooks() {
  nextRefresh = Date.now() + 60 * 60e3;
  try {
    const r = await fetch(`${STORE}/products.json?limit=250`, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('status ' + r.status);
    const { products } = await r.json();
    const list = products.filter((p) => p.variants?.some((v) => v.available !== false)).map((p) => {
      const v = p.variants.find((x) => x.available !== false);
      const price = Math.round(+v.price), mrp = Math.round(+v.compare_at_price || 0);
      const img = p.images?.[0]?.src || '';
      return toBook({ title: p.title, handle: p.handle, price, mrp: mrp > price ? mrp : 0, image: img && img + (img.includes('?') ? '&' : '?') + 'width=240' });
    });
    if (list.length) { books = list; pages.clear(); }
    log(`books: ${list.length}`);
  } catch (e) {
    nextRefresh = Date.now() + 10 * 60e3;
    log('books refresh failed, keeping the last list:', e.message);
  }
}
function booksFor(skills) {
  return [...new Set(skills.map((s) => bookFor(s, books)).filter(Boolean))].slice(0, 3); // none for non-software roles
}

// ---------- static files, read once ----------
const TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf' };
const files = new Map();
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (TYPES[path.extname(p)]) files.set('/' + path.relative(PUB, p).split(path.sep).join('/'), asset(fs.readFileSync(p), TYPES[path.extname(p)]));
  }
})(PUB);
function asset(body, type) { return { type, body, gz: type === 'image/png' ? null : zlib.gzipSync(body) }; }
for (const [id, d] of Object.entries(SAMPLES)) files.set(`/samples/${id}.svg`, asset(Buffer.from(pageSvg(layout(d), 0, id, true)), TYPES['.svg']));
const V = crypto.createHash('sha1').update(Buffer.concat([...files].filter(([k]) => /\.(js|css)$/.test(k)).map(([, f]) => f.body))).digest('hex').slice(0, 10);

// connect-src 'self' also means no script on the page can send a resume anywhere else
const CSP = ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https://cdn.shopify.com", "connect-src 'self'", "font-src 'self'", "frame-ancestors 'self' https://codekitab.com https://www.codekitab.com", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');

const pages = new Map(); // rendered HTML, cleared when the books change
function page(key, make) {
  if (Date.now() > nextRefresh) refreshBooks();
  if (!pages.has(key)) pages.set(key, asset(Buffer.from(make()), 'text/html; charset=utf-8'));
  return pages.get(key);
}
const ctx = () => ({ site: SITE, store: STORE, books, v: V });

function send(req, res, status, f, headers = {}) {
  const gz = f.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const body = gz ? f.gz : f.body;
  res.writeHead(status, { 'content-type': f.type, 'content-length': body.length, 'x-content-type-options': 'nosniff', vary: 'accept-encoding', ...(gz && { 'content-encoding': 'gzip' }), ...headers });
  res.end(req.method === 'HEAD' ? undefined : body);
}
const text = (s, type = 'text/plain; charset=utf-8') => ({ type, body: Buffer.from(s), gz: null });

const known = (p) => [...PAGES, ...GUIDES].some((x) => '/' + x.slug === p);

http.createServer((req, res) => {
  try {
    if (req.method === 'POST' && req.url === '/api/count') return stats.countRequest(req, res, new Set(books.map((b) => b.handle)));
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(req, res, 405, text('Method not allowed'));
    const url = new URL(req.url, 'http://x');
    const p = url.pathname;
    if (p === '/healthz') return send(req, res, 200, text(JSON.stringify({ ok: true, books: books.length }), 'application/json'));
    if (p === '/robots.txt') return send(req, res, 200, text(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`));
    if (p === '/sitemap.xml') {
      const pics = (list) => list.map((x) => `<image:image><image:loc>${SITE}/samples/${x.sample}.svg</image:loc></image:image>`).join('');
      const urls = [['/', pics(PAGES)], ...GUIDES.map((x) => ['/' + x.slug, '']), ...PAGES.map((x) => ['/' + x.slug, pics([x])])];
      return send(req, res, 200, text(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map(([u, img]) => `<url><loc>${SITE}${u}</loc><lastmod>${UPDATED}</lastmod>${img}</url>`).join('\n')}\n</urlset>\n`, 'application/xml'));
    }
    if (p === '/stats' && stats.enabled()) {
      if (!stats.allowed(req)) return send(req, res, 401, text('Password needed'), { 'www-authenticate': 'Basic realm="Resume builder numbers"', 'cache-control': 'no-store' });
      return send(req, res, 200, text(stats.statsPage((h) => books.find((b) => b.handle === h)?.title || h), 'text/html; charset=utf-8'), { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' });
    }
    if (p !== '/' && p.endsWith('/') && known(p.slice(0, -1))) return send(req, res, 301, text(''), { location: p.slice(0, -1) + url.search });
    const html = { 'cache-control': 'public, max-age=300', 'content-security-policy': CSP, 'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(), microphone=(), geolocation=()' };
    if (p === '/' || known(p)) stats.visit(req, p);
    if (p === '/') return send(req, res, 200, page('/', () => homePage(ctx())), html);
    const sp = PAGES.find((x) => '/' + x.slug === p);
    if (sp) return send(req, res, 200, page(p, () => samplePage(sp, { ...ctx(), books: booksFor(sp.skills) })), html);
    const g = GUIDES.find((x) => '/' + x.slug === p);
    if (g) return send(req, res, 200, page(p, () => guidePage(g, ctx())), html);
    const f = files.get(p);
    if (f) return send(req, res, 200, f, { 'cache-control': url.searchParams.get('v') === V || /^\/(fonts|js\/c-)/.test(p) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600' });
    send(req, res, 404, text('<!doctype html><meta name="viewport" content="width=device-width"><title>Page not found</title><p style="font:18px system-ui;margin:3rem">This page does not exist. <a href="/">Open the resume builder</a></p>', 'text/html; charset=utf-8'));
  } catch (e) {
    log('error', e);
    if (!res.headersSent) send(req, res, 500, text('Something went wrong.'));
  }
}).listen(PORT, () => { log(`listening on ${PORT}`); refreshBooks(); });
