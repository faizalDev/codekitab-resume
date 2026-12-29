// Anonymous daily totals. A visitor's address is used only in memory, to stop floods, and is never saved.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PAGES } from './shared/pages.js';
import { TEMPLATES } from './shared/model.js';
import { esc } from './shared/svg.js';

const DIR = process.env.STATS_DIR || '.stats', FILE = path.join(DIR, 'counts.json'), KEY = process.env.STATS_KEY || '';
const FIXED = new Set(['start', 'download:pdf', 'download:docx', 'share', 'friend', 'interview', 'resume2', 'photo', 'compiler', ...Object.keys(TEMPLATES).map((t) => 'design:' + t), ...PAGES.map((p) => 'sample:' + p.sample)]);
let days = {}, dirty = false;
try { days = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') { console.error('stats file unreadable, kept aside:', e.message); try { fs.renameSync(FILE, FILE + '.bad-' + Date.now()); } catch { /* read-only */ } } }

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const bump = (name) => { const d = (days[today()] ||= {}); d[name] = (d[name] || 0) + 1; dirty = true; };
export function flush() {
  if (!dirty) return;
  try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(FILE + '.tmp', JSON.stringify(days)); fs.renameSync(FILE + '.tmp', FILE); dirty = false; } catch (e) { console.error('stats not saved:', e.message); }
}
setInterval(flush, 20e3).unref();
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { flush(); process.exit(0); });

const hits = new Map();
setInterval(() => hits.clear(), 60e3).unref();
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|curl|wget|python|uptime|monitor/i;
export const visit = (req, p) => { if (req.method === 'GET' && !BOT.test(req.headers['user-agent'] || 'bot')) bump('page:' + p); };
export function countRequest(req, res, handles) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
  const n = (hits.get(ip) || 0) + 1;
  hits.set(ip, n);
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 300) req.destroy(); });
  req.on('end', () => {
    if (n <= 60 && !BOT.test(req.headers['user-agent'] || 'bot')) for (const e of new Set(body.split(',').slice(0, 4))) if (FIXED.has(e) || (e.startsWith('book:') && handles.has(e.slice(5)))) bump(e);
    res.writeHead(204).end();
  });
}

export function allowed(req) {
  const given = Buffer.from((req.headers.authorization || '').replace(/^Basic /, ''), 'base64').toString().split(':').slice(1).join(':');
  const h = (s) => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(h(given), h(KEY));
}
export const enabled = () => KEY.length >= 8;

export function statsPage(titleOf) {
  const keys = Object.keys(days).sort().reverse();
  const sum = (n) => { const t = {}; for (const k of keys.filter((x) => n === Infinity || Date.parse(today()) - Date.parse(x) < n * 86400e3)) for (const [e, c] of Object.entries(days[k])) t[e] = (t[e] || 0) + c; return t; };
  const cols = [1, 7, 30, Infinity].map(sum);
  const part = (t, p) => Object.entries(t).filter(([k]) => k.startsWith(p)).reduce((a, [, c]) => a + c, 0);
  const main = [['Page views', (t) => part(t, 'page:')], ['Started typing', (t) => t.start || 0], ['PDF downloads', (t) => t['download:pdf'] || 0], ['Word downloads', (t) => t['download:docx'] || 0], ['PDFs sent from phone', (t) => t.share || 0], ['Book link clicks', (t) => part(t, 'book:')], ['Interview tab opened', (t) => t.interview || 0], ['Extra resumes made', (t) => t.resume2 || 0], ['Photos added', (t) => t.photo || 0], ['Tell friends clicks', (t) => t.friend || 0], ['Compiler clicks', (t) => t.compiler || 0]];
  const table = (head, rows) => `<table><thead><tr><th>${head}</th><th>Today</th><th>7 days</th><th>30 days</th><th>All</th></tr></thead><tbody>${rows.map(([n, c]) => `<tr><td>${esc(n)}</td>${c.map((v) => `<td>${v.toLocaleString('en-IN')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const list = (p, name) => { const all = Object.keys(cols[3]).filter((k) => k.startsWith(p)).sort((a, b) => cols[3][b] - cols[3][a]); return all.length ? table('', all.map((k) => [name(k.slice(p.length)), cols.map((c) => c[k] || 0)])) : '<p>Nothing yet.</p>'; };
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Resume builder numbers</title>
<style>body{font:16px/1.5 system-ui,sans-serif;color:#17153b;background:#f3f2fb;margin:0 auto;max-width:820px;padding:24px 16px 60px}h1{font-size:26px;margin:0}h2{font-size:19px;margin:32px 0 8px}table{width:100%;border-collapse:collapse;background:#fff;font-variant-numeric:tabular-nums}th,td{padding:8px 10px;text-align:right;border-bottom:1px solid #d9d7ec}th{font-size:14px;color:#5a5880}th:first-child,td:first-child{text-align:left}p{color:#5a5880}</style>
<h1>Resume builder numbers</h1><p>Counts of actions, not people. One student can be counted more than once. Days follow Indian time.</p>
${table('', main.map(([n, f]) => [n, cols.map(f)]))}
<h2>Books clicked</h2>${list('book:', titleOf)}<h2>Designs downloaded</h2>${list('design:', (k) => TEMPLATES[k]?.name || k)}<h2>Samples opened</h2>${list('sample:', (k) => PAGES.find((p) => p.sample === k)?.label || k)}<h2>Pages viewed</h2>${list('page:', (k) => k)}</html>`;
}
