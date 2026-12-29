// Writes the resume as a plain Word file: real heading styles, a real bullet list, no tables or text boxes.
// An optional photo floats at the top right, so it never sits inside the text.
import { zipSync, strToU8 } from 'fflate';
import { jpegBytes } from '../shared/model.js';
import { PAGE, tint } from '../shared/layout.js';

const x = (s) => s.replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tw = (pt) => Math.round(pt * 20);
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';

export function makeDocx(l, meta) {
  const { T, scale } = l, size = T.base * scale, W = PAGE.w - 2 * T.margin;
  const color = l.accent.slice(1).toUpperCase();
  const rels = [];
  const run = (r) => {
    const t = `<w:r>${r.b ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${x(r.t)}</w:t></w:r>`;
    if (!r.h) return t;
    rels.push(encodeURI(r.h).replace(/%25/g, '%'));
    return `<w:hyperlink r:id="rId${rels.length + 10}">${t}</w:hyperlink>`;
  };
  const p = (style, inner, extra = '') => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${extra}</w:pPr>${inner}</w:p>`;
  const tabs = `<w:tabs><w:tab w:val="right" w:pos="${tw(W)}"/></w:tabs>`;
  const pic = l.photo, emu = (pt) => Math.round(pt * 12700);
  const photo = pic ? `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="2" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="margin"><wp:align>right</wp:align></wp:positionH><wp:positionV relativeFrom="margin"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${emu(pic.w)}" cy="${emu(pic.h)}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="1" name="Photo" descr="Photo"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="photo.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId3"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu(pic.w)}" cy="${emu(pic.h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:ln w="12700"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:miter lim="800000"/></a:ln></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>` : '';
  const isTop = (k) => k === 'name' || k === 'headline' || k === 'contact';
  // Header lines stop before the photo, and the last one leaves room for the rest of it
  const clear = (i) => {
    if (!pic) return '';
    const side = tw(pic.w + 14), last = !isTop(l.blocks[i + 1]?.k);
    return `${last ? `<w:spacing w:after="${tw(pic.short + 8)}"/>` : ''}<w:ind w:left="${T.align === 'center' ? side : 0}" w:right="${side}"/>`;
  };
  let prev = '';
  const body = (pic && !isTop(l.blocks[0]?.k) ? p('Normal', photo, `<w:spacing w:after="${tw(pic.h - size)}"/>`) : '') + l.blocks.map((b, i) => {
    const img = i === 0 && isTop(b.k) ? photo : '';
    const runs = (b.runs || []).map(run).join('');
    const next = l.blocks[i + 1]?.k;
    const keep = next === 'bullet' || next === 'sub' ? '<w:keepNext/>' : '';
    let s;
    if (b.k === 'name') s = p('Title', img + run({ t: b.runs[0].t }), clear(i));
    else if (b.k === 'headline') s = p('Subtitle', img + runs, clear(i));
    else if (b.k === 'contact') s = p('Contact', img + b.items.map((it, j) => (l.breaks.has(j) ? '<w:r><w:br/></w:r>' : j ? run({ t: '  |  ' }) : '') + run(it)).join(''), clear(i));
    else if (b.k === 'heading') s = p('Heading1', run({ t: T.head === 'tag' ? ` ${b.runs[0].t} ` : b.runs[0].t }));
    else if (b.k === 'row' || b.k === 'sub') s = p(b.k === 'row' ? 'Entry' : 'EntrySub', runs + (b.right ? `<w:r><w:tab/></w:r>${run({ t: b.right })}` : ''), keep + tabs + (b.k === 'row' && prev === 'heading' ? '<w:spacing w:before="0"/>' : ''));
    else if (b.k === 'bullet') s = p('ListBullet', runs);
    else s = p('Normal', runs);
    prev = b.k;
    return s;
  }).join('');

  const hp = (pt) => Math.round(pt * 2);
  const line = `w:line="${Math.round((T.font === 'carlito' ? 1.04 : 1.1) * 240)}" w:lineRule="auto"`;
  const jc = T.align === 'center' ? '<w:jc w:val="center"/>' : '';
  const style = (id, name, ppr, rpr = '', based = 'Normal') => `<w:style w:type="paragraph"${/^(Entry|EntrySub|Contact)$/.test(id) ? ' w:customStyle="1"' : ''} w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="${based}"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  // Word versions of each design, using only paragraph borders and shading
  const edge = (side, sz = 6, space = 1) => `<w:${side} w:val="single" w:sz="${sz}" w:space="${space}" w:color="${color}"/>`;
  const shade = (hex) => `<w:shd w:val="clear" w:color="auto" w:fill="${hex.replace('#', '').toUpperCase()}"/>`;
  const H = { below: `<w:pBdr>${edge('bottom')}</w:pBdr>`, above: `<w:pBdr>${edge('top')}</w:pBdr>`, center: `<w:pBdr>${edge('bottom', 4, 2)}</w:pBdr>`, timeline: `<w:pBdr>${edge('left', 36, 6)}</w:pBdr>`, box: `<w:pBdr>${edge('left', 24, 4)}</w:pBdr>${shade(tint(l.accent))}`, tag: `<w:pBdr>${edge('bottom', 10, 0)}</w:pBdr>`, plain: '' }[T.head];
  const hColor = T.head === 'tag' ? 'FFFFFF' : color, band = T.band ? shade(l.accent) : '';
  const styles = `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${T.word}" w:hAnsi="${T.word}" w:cs="${T.word}" w:eastAsia="${T.word}"/><w:sz w:val="${hp(size)}"/><w:szCs w:val="${hp(size)}"/><w:lang w:val="en-IN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="0" ${line}/></w:pPr></w:pPrDefault></w:docDefaults>`
    + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="16"/></w:pPr></w:style>'
    + style('Title', 'Title', `${T.strip ? `<w:pBdr>${edge('top', 48, 8)}</w:pBdr>` : band}<w:spacing w:after="0"/>${jc}`, `${T.light ? '' : '<w:b/>'}<w:color w:val="${T.band ? 'FFFFFF' : color}"/><w:sz w:val="${hp(T.nameSize * Math.max(scale, 0.92))}"/>`)
    + style('Subtitle', 'Subtitle', `${band}<w:spacing w:after="${T.band ? 0 : 20}"/>${jc}`, `<w:color w:val="${T.band ? 'FFFFFF' : '333333'}"/><w:sz w:val="${hp(size * 1.08)}"/>`)
    + style('Contact', 'Contact', `${band}<w:spacing w:after="${T.band ? 60 : 16}"/>${jc}`, T.band ? '<w:color w:val="FFFFFF"/>' : '')
    + style('Heading1', 'heading 1', `<w:keepNext/>${H}<w:spacing w:before="${tw(T.gap * scale)}" w:after="${tw(3 * scale)}"/>${T.head === 'center' ? '<w:jc w:val="center"/>' : ''}<w:outlineLvl w:val="0"/>`, `${T.light && T.head === 'center' ? '' : '<w:b/>'}${T.upper ? '<w:caps/>' : ''}<w:color w:val="${hColor}"/><w:sz w:val="${hp(size * 1.12)}"/>${T.head === 'tag' ? shade(l.accent) : ''}`)
    + style('Entry', 'Entry', `${tabs}<w:spacing w:before="${tw(3.2 * scale)}" w:after="0"/>`)
    + style('EntrySub', 'Entry Details', `${tabs}<w:spacing w:after="0"/>`)
    + style('ListBullet', 'List Bullet', `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="16"/><w:ind w:left="${tw(size * 1.05)}" w:hanging="${tw(size * 0.8)}"/>`)
    + '</w:styles>';
  const files = {
    '[Content_Types].xml': `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>${pic ? '<Default Extension="jpg" ContentType="image/jpeg"/>' : ''}<Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    '_rels/.rels': `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    'docProps/core.xml': `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${x(meta.title)}</dc:title><dc:creator>${x(meta.author)}</dc:creator></cp:coreProperties>`,
    'word/document.xml': `${HEAD}<w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${tw(T.margin * 0.85)}" w:bottom="${tw(T.margin * 0.7)}" w:left="${tw(T.margin)}" w:right="${tw(T.margin)}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    'word/styles.xml': styles,
    'word/numbering.xml': `${HEAD}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`,
    'word/_rels/document.xml.rels': `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>${pic ? '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/photo.jpg"/>' : ''}${rels.map((h, i) => `<Relationship Id="rId${i + 11}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${x(h)}" TargetMode="External"/>`).join('')}</Relationships>`,
  };
  const parts = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)]));
  if (pic) parts['word/media/photo.jpg'] = jpegBytes(pic.src);
  return zipSync(parts, { level: 6 });
}
