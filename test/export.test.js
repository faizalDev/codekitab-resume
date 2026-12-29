import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { unzipSync, strFromU8 } from 'fflate';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { SAMPLES } from '../shared/samples.js';
import { TEMPLATES, jpegSize, plainText, normalise, blank, hrefOf, fileName, isEmpty } from '../shared/model.js';
import { layout, PAGE } from '../shared/layout.js';
import { checkResume } from '../shared/check.js';
import { matchJob, findSkills, SKILLS, isTech } from '../shared/skills.js';
import { makePdf } from '../src/pdf.js';
import { makeDocx } from '../src/docx.js';

const font = (f) => Object.fromEntries(['R', 'B'].map((s) => [s, new Uint8Array(fs.readFileSync(new URL(`../public/fonts/${f}-${s}.ttf`, import.meta.url)))]));
const words = (s) => s.toLowerCase().replace(/[|•]/g, ' ').split(/\s+/).filter(Boolean);
const pdfText = async (bytes) => {
  const doc = await getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  let s = '';
  for (let i = 1; i <= doc.numPages; i++) for (const it of (await (await doc.getPage(i)).getTextContent()).items) s += it.str + (it.hasEOL ? '\n' : ' ');
  return s;
};

for (const [id, base] of Object.entries(SAMPLES)) for (const t of Object.keys(TEMPLATES)) {
  test(`${id} / ${t}: one page, PDF and Word text complete and in order`, async () => {
    const d = structuredClone(base); d.style.template = t;
    const l = layout(d), want = words(plainText(d)).join('');
    assert.equal(l.pages.length, 1);
    assert.equal(l.dropped.size, 0);
    for (const o of l.pages[0]) if (o.k === 'text') assert.ok(o.x >= 0 && o.x + o.w <= PAGE.w - l.T.margin + 1 && o.y < PAGE.h, o.t);
    const pdf = makePdf(l, { title: 'T', author: 'A' }, font(l.font));
    if (process.env.OUT) { fs.mkdirSync(process.env.OUT, { recursive: true }); fs.writeFileSync(`${process.env.OUT}/${id}-${t}.pdf`, pdf); fs.writeFileSync(`${process.env.OUT}/${id}-${t}.docx`, makeDocx(l, { title: 'T', author: 'A' })); }
    assert.equal(words(await pdfText(pdf)).join(''), want);
    const xml = strFromU8(unzipSync(makeDocx(l, { title: 'T', author: 'A' }))['word/document.xml']);
    assert.ok(!/<w:tbl|<w:drawing|txbx/.test(xml));
    const wt = xml.replace(/<w:tab\/>|<w:br\/>|<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
    assert.equal(words(wt).join(''), want);
  });
}
test('samples pass their own checklist apart from the example contact details', () => {
  for (const [id, d] of Object.entries(SAMPLES)) assert.deepEqual(checkResume(d, layout(d)).filter((c) => !c.ok && !/sample details/.test(c.text)).map((c) => c.text), [], id);
});
test('long, odd and hostile input', () => {
  const d = blank();
  d.basics.name = 'आर्यन 🙂 O’Brien & <b>'; d.basics.website = 'javascript:alert(1)';
  d.projects[0] = { name: 'x'.repeat(300), tech: '', link: 'a.co/(b)', date: '', bullets: Array(120).fill('Saved ₹2 lakh for users – “great”').join('\n') };
  const l = layout(d);
  assert.ok(l.pages.length > 1 && l.dropped.size > 0);
  assert.equal(hrefOf('javascript:alert(1)'), '');
  assert.ok(makePdf(l, { title: d.basics.name, author: '' }, font(l.font)).length > 1000);
  makeDocx(l, { title: d.basics.name, author: '' });
  assert.equal(fileName(d, 'pdf'), 'OBrien-b-Resume.pdf');
  assert.ok(isEmpty(normalise({ order: ['__proto__', 'x'], education: 'no', style: { template: 'constructor' } })));
  assert.equal(normalise({ style: { template: 'constructor' } }).style.template, 'classic');
});
test('job match', () => {
  const f = (s) => findSkills(s);
  assert.deepEqual(f('We go to market and excel at rest'), []);
  assert.deepEqual(f('JavaScript developer').sort(), ['JavaScript']);
  assert.ok(f('Skills: C, C++, Go, R.').join() === 'C,C++,Go,R', f('Skills: C, C++, Go, R.').join());
  assert.ok(!f('R&D team').includes('R'));
  assert.ok(f('Knowledge of Java.').includes('Java') && f('Node.js, REST APIs').length === 2);
  const m = matchJob(SAMPLES['btech-cse'], 'Need Java, SQL, Git, Kubernetes');
  assert.deepEqual([m.have, m.total], [3, 4]);
  assert.ok(isTech(SAMPLES['btech-cse']) && isTech(SAMPLES.internship) && isTech(SAMPLES['electronics-engineer']));
  for (const x of ['nurse', 'teacher', 'accountant', 'hr', 'mba-marketing', 'civil-engineer', 'mechanical-engineer', 'digital-marketing', 'ui-ux-designer']) assert.ok(!isTech(SAMPLES[x]), x);
  assert.equal(new Set(SKILLS.map((s) => s.name)).size, SKILLS.length);
});
test('interview questions: every sample gets some, each with an answer', async () => {
  const { questionsFor, BANK } = await import('../shared/questions.js');
  for (const k of Object.keys(BANK)) { assert.ok(SKILLS.some((s) => s.name === k) || k === 'Java', k); for (const [q, a] of BANK[k]) assert.ok(q && a.length > 20 && a.length < 260, q); }
  for (const [id, d] of Object.entries(SAMPLES)) { const r = questionsFor(d); assert.ok(r.groups.length >= 1 && r.own.length >= 3, id); }
  assert.equal(questionsFor(SAMPLES['btech-cse'], 'Need MySQL and Docker').groups[0].asked, true);
});
const PHOTO = 'data:image/jpeg;base64,' + fs.readFileSync(new URL('photo.jpg', import.meta.url)).toString('base64');
for (const [id, base] of Object.entries(SAMPLES)) for (const t of Object.keys(TEMPLATES)) {
  test(`${id} / ${t} with a photo: one page, text complete and clear of the photo`, async () => {
    const d = normalise({ ...structuredClone(base), photo: PHOTO }); d.style.template = t;
    const l = layout(d), want = words(plainText(d)).join(''), p = l.photo;
    assert.equal(l.pages.length, 1);
    for (const o of l.pages[0]) if (o.k === 'text') assert.ok(o.x >= 0 && (o.y - o.size > p.y + p.h - 6 || o.x + o.w < p.x - 4), 'overlaps the photo: ' + o.t);
    const pdf = makePdf(l, { title: 'T', author: 'A' }, font(l.font)), docx = makeDocx(l, { title: 'T', author: 'A' });
    if (process.env.OUT) { fs.mkdirSync(process.env.OUT, { recursive: true }); fs.writeFileSync(`${process.env.OUT}/photo-${id}-${t}.pdf`, pdf); fs.writeFileSync(`${process.env.OUT}/photo-${id}-${t}.docx`, docx); }
    assert.equal(words(await pdfText(pdf)).join(''), want);
    const z = unzipSync(docx), xml = strFromU8(z['word/document.xml']);
    assert.equal(xml.split('<w:drawing>').length, 2);
    assert.ok(z['word/media/photo.jpg'].length > 1000);
    assert.equal(words(xml.replace(/<wp:anchor.*?<\/wp:anchor>/, '').replace(/<w:tab\/>|<w:br\/>|<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')).join(''), want);
  });
}
test('only a passport-shaped JPEG is accepted as a photo', () => {
  assert.deepEqual(jpegSize(PHOTO), { w: 413, h: 531 });
  for (const bad of ['https://x.co/a.jpg', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/jpeg;base64,AAAA', PHOTO + '"><script>', 7, null]) assert.equal(normalise({ photo: bad }).photo, '');
  for (const t of Object.keys(TEMPLATES)) { // a photo with little or no text beside it
    const d = blank(); d.photo = PHOTO; d.style.template = t; d.summary = 'Only a summary';
    makePdf(layout(d), { title: '', author: '' }, font(layout(d).font)); makeDocx(layout(d), { title: '', author: '' });
  }
  const d = blank(); d.basics.name = 'A B'; d.style.template = 'banner';
  assert.equal(layout(d).pages[0][0].k, 'rect'); // white name needs its band even before anything else is typed
});
