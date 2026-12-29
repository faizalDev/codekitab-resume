import { PAGE } from './layout.js';
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FALLBACK = { tinos: "'Times New Roman', serif", arimo: 'Arial, sans-serif', carlito: 'Calibri, sans-serif' };
const n = (v) => +v.toFixed(2);

// `standalone` is for thumbnails shown as images, which cannot load the resume fonts: it pins each
// piece of text to its real width so a substitute font cannot overflow.
export function pageSvg(l, i, label, standalone) {
  const body = l.pages[i].map((o) => {
    if (o.k === 'text') return `<text x="${n(o.x)}" y="${n(o.y)}" font-size="${n(o.size)}" fill="${o.color}"${o.b ? ' font-weight="700"' : ''}${standalone ? ` textLength="${n(o.w)}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(o.t)}</text>`;
    if (o.k === 'rect') return `<rect x="${n(o.x)}" y="${n(o.y)}" width="${n(o.w)}" height="${n(o.h)}" fill="${o.color}"/>`;
    if (o.k === 'img') return `<image x="${n(o.x)}" y="${n(o.y)}" width="${n(o.w)}" height="${n(o.h)}" preserveAspectRatio="none" href="${esc(o.src)}"/>`;
    if (o.k === 'dot') return `<circle cx="${n(o.x)}" cy="${n(o.y)}" r="${o.r}" fill="${o.color}"/>`;
    return '';
  }).join('');
  return `<svg class="sheet" viewBox="0 0 ${PAGE.w} ${PAGE.h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg" font-family="ck-${l.font}, ${FALLBACK[l.font]}" xml:space="preserve" style="white-space:pre"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;
}
