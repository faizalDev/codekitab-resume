// Places every word on A4 pages (points, origin top-left). The preview draws the result as SVG
// and the PDF writer draws the same result, so what the student sees is what they download.
import METRICS from './metrics.js';
import { TEMPLATES, ACCENTS, SIZES, buildBlocks } from './model.js';

export const PAGE = { w: 595.28, h: 841.89 };
export { METRICS };

const SWAP = { '\u2010': '-', '\u2011': '-', '\u2012': '–', '\u2015': '—', '\u202f': ' ', '\u2009': ' ', '\u200b': '', '\u200d': '', '\ufeff': '', '\u25cf': '•', '\u25aa': '•', '\u2192': '-', '\u00ad': '' };
// Keep only characters the resume fonts have; `dropped` collects the rest for a warning.
export function fontText(t, font = 'arimo', dropped) {
  const g = METRICS[font].R.g;
  let s = '';
  for (const ch of t.normalize('NFC')) {
    const c = ch in SWAP ? SWAP[ch] : ch;
    if (c === '' || g[c.codePointAt(0)]) s += c;
    else if (dropped) dropped.add(ch);
  }
  return s;
}
export function widthOf(t, font, bold, size) {
  const g = METRICS[font][bold ? 'B' : 'R'].g;
  let w = 0;
  for (const ch of t) w += g[ch.codePointAt(0)]?.[1] ?? 0;
  return (w * size) / 1000;
}

// Break runs into lines no wider than `width`.
function wrap(runs, font, size, width, dropped) {
  const words = []; // {parts:[{t,b,h}], space: width of the space before}
  let cur = null, space = false;
  for (const run of runs) {
    for (const piece of fontText(run.t, font, dropped).split(/(\s+)/)) {
      if (!piece) continue;
      if (/^\s+$/.test(piece)) { cur = null; space = true; continue; }
      if (!cur) { cur = { parts: [], space: space && words.length > 0 }; words.push(cur); space = false; }
      cur.parts.push({ t: piece, b: run.b, h: run.h });
    }
  }
  const out = [[]];
  let x = 0;
  const push = (part, sp) => {
    const line = out[out.length - 1];
    const last = line[line.length - 1];
    if (last && last.b === part.b && last.h === part.h) last.t += (sp ? ' ' : '') + part.t;
    else {
      if (sp && last) last.t += ' ';
      line.push({ ...part });
    }
  };
  for (const w of words) {
    const ww = w.parts.reduce((n, p) => n + widthOf(p.t, font, p.b, size), 0);
    const sw = w.space ? widthOf(' ', font, false, size) : 0;
    if (x > 0 && x + sw + ww > width) { out.push([]); x = 0; }
    if (ww > width) { // one very long word, such as a URL
      for (const p of w.parts) for (const ch of p.t) {
        const cw = widthOf(ch, font, p.b, size);
        if (x + cw > width) { out.push([]); x = 0; }
        push({ t: ch, b: p.b, h: p.h }, false); x += cw;
      }
      continue;
    }
    w.parts.forEach((p, i) => push(p, i === 0 && w.space && x > 0));
    x += (x > 0 ? sw : 0) + ww;
  }
  return out;
}

// The accent mixed into white, for heading backgrounds
export const tint = (hex, k = 0.13) => '#' + [1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * k).toString(16).padStart(2, '0')).join('');

const PHOTO_H = 80, PHOTO_W = (PHOTO_H * 35) / 45, PHOTO_GAP = 14;

function flow(blocks, T, accent, scale, photo) {
  const font = T.font, size = T.base * scale, lh = size * 1.27;
  const ind0 = T.indent || 0;
  let L = T.margin, W = PAGE.w - 2 * T.margin;
  const top = T.margin * 0.85, bottom = PAGE.h - top;
  const pages = [[]];
  const dropped = new Set(), breaks = new Set(); // breaks: contact details that start a new line
  const dots = []; // timeline: [page, y]
  let y = T.strip ? top + 6 : top;
  const ops = () => pages[pages.length - 1];
  const room = (h) => { if (y + h > bottom) { pages.push([]); y = top; } };
  const rect = (x, yy, w, h, color) => ({ k: 'rect', x, y: yy, w, h, color });
  const text = (line, x, base, sz, color) => {
    for (const p of line) {
      const w = widthOf(p.t, font, p.b, sz);
      ops().push({ k: 'text', x, y: base, t: p.t, b: p.b, size: sz, color, w });
      if (p.h) ops().push({ k: 'link', x, y: base - sz * 0.8, w: widthOf(p.t.trimEnd(), font, p.b, sz), h: sz * 1.05, href: p.h });
      x += w;
    }
  };
  const widthLine = (line, sz) => line.reduce((n, p) => n + widthOf(p.t, font, p.b, sz), 0);
  const put = (runs, sz, { width = W, align = 'left', color = '#111111', step = sz * 1.27 } = {}) => {
    for (const line of wrap(runs, font, sz, width, dropped)) {
      room(step);
      text(line, align === 'center' ? L + (width - widthLine(line, sz)) / 2 : L, y + sz * 0.95, sz, color);
      y += step;
    }
  };
  const isTop = (b) => b && (b.k === 'name' || b.k === 'headline' || b.k === 'contact');
  const band = T.band && isTop(blocks[0]);
  const ink = (c) => (band ? '#ffffff' : c);
  let prev = '';
  // The photo sits top right. The name and contact lines keep clear of it, on both sides when centred.
  const fullL = L, fullW = W, side = photo ? PHOTO_W + PHOTO_GAP : 0;
  let pic = null, inTop = true;
  if (photo) {
    pic = { k: 'img', x: L + W - PHOTO_W, y, w: PHOTO_W, h: PHOTO_H, src: photo };
    const line = band ? 1.5 : 1; // a border in the resume's colour, drawn inside the photo's own space
    ops().push(rect(pic.x, y, PHOTO_W, PHOTO_H, band ? '#ffffff' : accent), { ...pic, x: pic.x + line, y: y + line, w: PHOTO_W - 2 * line, h: PHOTO_H - 2 * line });
    if (T.align === 'center') L += side;
    W -= T.align === 'center' ? 2 * side : side;
  }
  const endTop = () => {
    inTop = false;
    L = fullL + ind0; W = fullW - ind0;
    if (pic) { pic.short = Math.max(0, pic.y + PHOTO_H - y); if (pages.length === 1) y += pic.short + (band ? 0 : 3); }
    if (band) { pages[0].unshift(rect(0, 0, PAGE.w, y + 13 * scale, accent)); y += 15 * scale; }
  };
  let sec = 'basics'; // every op remembers its section, so a click on the page can open it in the form
  blocks.forEach((b) => {
    if (b.k === 'heading') sec = b.key;
    if (inTop && !isTop(b)) endTop();
    if (b.k === 'name') {
      const sz = T.nameSize * Math.max(scale, 0.92);
      put(b.runs.map((r) => ({ ...r, b: !T.light })), sz, { align: T.align, color: ink(accent), step: sz * 1.18 });
    } else if (b.k === 'headline') put(b.runs, size * 1.08, { align: T.align, color: ink('#333333') });
    else if (b.k === 'contact') {
      // Never split one contact detail across two lines
      const sep = '  |  ';
      let line = [], w = 0;
      const rows = [];
      for (const [i, it] of b.items.entries()) {
        const t = fontText(it.t, font, dropped), iw = widthOf(t, font, false, size), sw = widthOf(sep, font, false, size);
        if (line.length && w + sw + iw > W - size) { // a little slack, as Word measures text slightly differently
          rows.push(line); line = []; w = 0; breaks.add(i); }
        if (line.length) { line.push({ t: sep, b: false, h: '' }); w += sw; }
        line.push({ ...it, t }); w += iw;
      }
      rows.push(line);
      y += size * 0.12;
      for (const l of rows) { text(l, T.align === 'center' ? L + (W - widthLine(l, size)) / 2 : L, y + size * 0.95, size, ink('#222222')); y += lh; }
    } else if (b.k === 'heading') {
      const hs = size * (T.head === 'plain' || T.head === 'timeline' ? 1.16 : 1.12), hh = hs * 1.22;
      const line = [{ t: T.upper ? b.runs[0].t.toUpperCase() : b.runs[0].t, b: !(T.light && T.head === 'center'), h: '' }];
      const hw = widthLine(line, hs);
      y += T.gap * scale;
      room(hs * 1.5 + lh * 3); // keep a heading with the lines under it
      if (T.head === 'above') { ops().push(rect(L, y - 0.4, W, 0.8, accent)); y += 2.5 * scale; }
      if (T.head === 'box') {
        ops().push(rect(L, y, W, hh + 3 * scale, tint(accent)), rect(L, y, 3, hh + 3 * scale, accent));
        text(line, L + 9, y + 1.5 * scale + hs * 0.95, hs, accent);
        y += hh + 3 * scale + 4 * scale;
      } else if (T.head === 'tag') {
        ops().push(rect(L, y, hw + 14, hh + 2 * scale, accent), rect(L + hw + 14, y + hh + 2 * scale - 1.2, W - hw - 14, 1.2, accent));
        text(line, L + 7, y + scale + hs * 0.95, hs, '#ffffff');
        y += hh + 2 * scale + 4.5 * scale;
      } else if (T.head === 'center') {
        const x = L + (W - hw) / 2, mid = y + hs * 0.65, arm = (W - hw) / 2 - 12;
        ops().push(rect(L, mid, arm, 0.6, accent), rect(L + W - arm, mid, arm, 0.6, accent));
        text(line, x, y + hs * 0.95, hs, accent);
        y += hh + 2.5 * scale;
      } else {
        if (T.head === 'timeline') dots.push([pages.length - 1, y + hs * 0.62]);
        text(line, L, y + hs * 0.95, hs, accent); y += hh;
        if (T.head === 'below') { ops().push(rect(L, y + 0.25, W, 0.7, accent)); y += 3.6 * scale; } else y += 1.5 * scale;
      }
    } else if (b.k === 'row' || b.k === 'sub') {
      if (b.k === 'row' && prev !== 'heading') y += 3.2 * scale;
      room(lh * 2);
      const right = fontText(b.right || '', font, dropped), rw = right ? widthOf(right, font, false, size) : 0;
      const at = y, page = pages.length;
      put(b.runs, size, { width: W - (rw ? rw + 14 : 0) });
      if (right) pages[page - 1].push({ k: 'text', x: L + W - rw, y: at + size * 0.95, t: right, b: false, size, color: '#333333', w: rw });
    } else if (b.k === 'bullet') {
      const ind = size * 1.05;
      wrap(b.runs, font, size, W - ind, dropped).forEach((l, j) => {
        room(lh);
        if (!j) text([{ t: '•', b: false, h: '' }], L + size * 0.25, y + size * 0.95, size, '#111111');
        text(l, L + ind, y + size * 0.95, size, '#111111');
        y += lh;
      });
      y += 0.8 * scale;
    } else if (b.k === 'para') { put(b.runs, size); y += 0.8 * scale; }
    prev = b.k;
    for (const p of pages.slice(-2)) for (let i = p.length - 1; i >= 0 && !p[i].sec; i--) p[i].sec = sec;
  });
  if (inTop) endTop();
  if (T.strip) for (const p of pages) p.unshift(rect(0, 0, PAGE.w, 9, accent));
  if (dots.length) { // the line first, then its dots on top
    const x = T.margin + 5;
    pages.forEach((p, i) => {
      const mine = dots.filter((d) => d[0] === i);
      if (i < dots[0][0]) return;
      const from = i === dots[0][0] ? mine[0][1] : top, to = i === pages.length - 1 ? y - 3 : bottom;
      p.unshift(rect(x - 0.6, from, 1.2, to - from, tint(accent, 0.4)), ...mine.map((d) => ({ k: 'dot', x, y: d[1], r: 4, color: accent })));
    });
  }
  return { pages, dropped, end: y, photo: pic, breaks };
}

export function layout(d) {
  const T = TEMPLATES[d.style.template], accent = ACCENTS[d.style.accent];
  const blocks = buildBlocks(d), want = SIZES[d.style.size];
  let scale = want, r = flow(blocks, T, accent, scale, d.photo);
  if (d.style.fit && r.pages.length > 1) {
    const min = 9 / T.base; // never below 9 pt
    for (let s = want - 0.01; s >= min; s -= 0.01) {
      const t = flow(blocks, T, accent, s, d.photo);
      if (t.pages.length === 1) { r = t; scale = s; break; }
    }
  }
  return { ...r, scale, size: T.base * scale, font: T.font, T, accent, blocks };
}
