// A small PDF writer: real Unicode text (never outlines or images), embedded fonts, a ToUnicode
// map so applicant tracking systems and copy-paste read the exact characters, and clickable links.
import { zlibSync } from 'fflate';
import { jpegSize, jpegBytes } from '../shared/model.js';
import { PAGE, METRICS } from '../shared/layout.js';

const enc = (s) => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
const hex4 = (n) => n.toString(16).padStart(4, '0').toUpperCase();
const utf16 = (s) => '<FEFF' + Array.from({ length: s.length }, (_, i) => hex4(s.charCodeAt(i))).join('') + '>';
const num = (v) => String(+v.toFixed(2));
const rgb = (h) => [1, 3, 5].map((i) => num(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
const uri = (s) => '(' + encodeURI(s).replace(/%25/g, '%').replace(/[\\()]/g, '\\$&') + ')';

// fonts: {R: Uint8Array, B: Uint8Array}
export function makePdf(l, meta, fonts) {
  const objs = []; // each is an array of strings / byte arrays
  const add = (...p) => { objs.push(p); return objs.length; };
  const stream = (dict, bytes) => { const z = zlibSync(bytes, { level: 9 }); return [`<< ${dict} /Filter /FlateDecode /Length ${z.length} >>\nstream\n`, z, '\nendstream']; };

  const catalog = add(), pagesId = add();
  const fontIds = {};
  for (const st of ['R', 'B']) {
    const m = METRICS[l.font][st], name = 'CKRESU+' + m.ps;
    const file = add(...stream(`/Length1 ${fonts[st].length}`, fonts[st]));
    const desc = add(`<< /Type /FontDescriptor /FontName /${name} /Flags 32 /FontBBox [${m.bbox.join(' ')}] /ItalicAngle 0 /Ascent ${m.asc} /Descent ${m.desc} /CapHeight ${m.cap} /StemV ${st === 'B' ? 140 : 80} /FontFile2 ${file} 0 R >>`);
    const byGid = new Map();
    for (const [c, [g, w]] of Object.entries(m.g)) if (!byGid.has(g)) byGid.set(g, [+c, w]);
    const gl = [...byGid].sort((a, b) => a[0] - b[0]);
    const cid = add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /DW 500 /W [${gl.map(([g, [, w]]) => `${g} [${w}]`).join(' ')}] >>`);
    let cm = '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
    for (let i = 0; i < gl.length; i += 100) {
      const part = gl.slice(i, i + 100);
      cm += `${part.length} beginbfchar\n${part.map(([g, [c]]) => `<${hex4(g)}> <${hex4(c)}>`).join('\n')}\nendbfchar\n`;
    }
    cm += 'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
    const tu = add(...stream('', enc(cm)));
    fontIds[st] = add(`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${tu} 0 R >>`);
  }
  let image = 0;
  if (l.photo) {
    const { w: iw, h: ih } = jpegSize(l.photo.src), b = jpegBytes(l.photo.src);
    image = add(`<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n`, b, '\nendstream');
  }
  const Y = (y) => num(PAGE.h - y);
  const kids = l.pages.map((ops) => {
    let c = '';
    const annots = [];
    for (const o of ops) {
      if (o.k === 'text') {
        const g = METRICS[l.font][o.b ? 'B' : 'R'].g;
        c += `BT /${o.b ? 'FB' : 'FR'} ${num(o.size)} Tf ${rgb(o.color)} rg ${num(o.x)} ${Y(o.y)} Td <${Array.from(o.t, (ch) => hex4(g[ch.codePointAt(0)][0])).join('')}> Tj ET\n`;
      } else if (o.k === 'rect') c += `${rgb(o.color)} rg ${num(o.x)} ${Y(o.y + o.h)} ${num(o.w)} ${num(o.h)} re f
`;
      else if (o.k === 'img') c += `q ${num(o.w)} 0 0 ${num(o.h)} ${num(o.x)} ${Y(o.y + o.h)} cm /Photo Do Q\n`;
      else if (o.k === 'dot') {
        const q = o.r * 0.5523, X = (d) => num(o.x + d), V = (d) => Y(o.y + d), r = o.r;
        c += `${rgb(o.color)} rg ${X(r)} ${V(0)} m ${X(r)} ${V(q)} ${X(q)} ${V(r)} ${X(0)} ${V(r)} c ${X(-q)} ${V(r)} ${X(-r)} ${V(q)} ${X(-r)} ${V(0)} c ${X(-r)} ${V(-q)} ${X(-q)} ${V(-r)} ${X(0)} ${V(-r)} c ${X(q)} ${V(-r)} ${X(r)} ${V(-q)} ${X(r)} ${V(0)} c f
`;
      }
      else annots.push(add(`<< /Type /Annot /Subtype /Link /Rect [${num(o.x)} ${Y(o.y + o.h)} ${num(o.x + o.w)} ${Y(o.y)}] /Border [0 0 0] /A << /S /URI /URI ${uri(o.href)} >> >>`));
    }
    const content = add(...stream('', enc(c)));
    return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE.w} ${PAGE.h}] /Resources << /Font << /FR ${fontIds.R} 0 R /FB ${fontIds.B} 0 R >>${image ? ` /XObject << /Photo ${image} 0 R >>` : ''} >> /Contents ${content} 0 R${annots.length ? ` /Annots [${annots.map((a) => a + ' 0 R').join(' ')}]` : ''} >>`);
  });
  objs[catalog - 1] = [`<< /Type /Catalog /Pages ${pagesId} 0 R /Lang (en-IN) /ViewerPreferences << /DisplayDocTitle true >> >>`];
  objs[pagesId - 1] = [`<< /Type /Pages /Kids [${kids.map((k) => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`];
  const info = add(`<< /Title ${utf16(meta.title)} /Author ${utf16(meta.author)} /Creator (CodeKitab Resume Builder) >>`);

  const chunks = [];
  let len = 0;
  const w = (p) => { const b = typeof p === 'string' ? enc(p) : p; chunks.push(b); len += b.length; };
  w('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n');
  const at = objs.map((parts, i) => { const pos = len; w(`${i + 1} 0 obj\n`); parts.forEach(w); w('\nendobj\n'); return pos; });
  const xref = len;
  w(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(len);
  let p = 0;
  for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}
