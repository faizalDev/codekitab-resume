// The resume's data shape, and the one list of blocks that the preview, PDF, Word file,
// checklist and job match are all made from.

export const SECTIONS = {
  summary: 'Summary',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  certifications: 'Certifications',
  achievements: 'Achievements',
  positions: 'Positions of Responsibility',
  languages: 'Languages',
};
export const DEFAULT_ORDER = Object.keys(SECTIONS);

// head: how section headings are drawn. band: coloured block behind the name. Every design stays a
// single column in one reading order; only colour, lines, type and spacing differ.
export const TEMPLATES = {
  classic: { name: 'Classic', font: 'tinos', word: 'Times New Roman', base: 10.8, nameSize: 21, align: 'center', margin: 46, gap: 9, head: 'below', upper: true, accent: 'black' },
  banner: { name: 'Banner', font: 'arimo', word: 'Arial', base: 9.9, nameSize: 25, align: 'left', margin: 44, gap: 10, head: 'plain', upper: true, band: true, accent: 'navy' },
  modern: { name: 'Modern', font: 'arimo', word: 'Arial', base: 9.9, nameSize: 23, align: 'left', margin: 46, gap: 10, head: 'below', accent: 'indigo' },
  timeline: { name: 'Timeline', font: 'arimo', word: 'Arial', base: 9.8, nameSize: 23, align: 'left', margin: 44, gap: 11, head: 'timeline', indent: 20, accent: 'teal' },
  shaded: { name: 'Shaded', font: 'carlito', word: 'Calibri', base: 10.6, nameSize: 24, align: 'center', margin: 42, gap: 8, head: 'box', upper: true, accent: 'maroon' },
  elegant: { name: 'Elegant', font: 'tinos', word: 'Times New Roman', base: 10.8, nameSize: 27, align: 'center', margin: 52, gap: 11, head: 'center', light: true, accent: 'plum' },
  bold: { name: 'Bold', font: 'carlito', word: 'Calibri', base: 10.6, nameSize: 32, align: 'left', margin: 44, gap: 10, head: 'tag', upper: true, strip: true, accent: 'orange' },
  minimal: { name: 'Minimal', font: 'carlito', word: 'Calibri', base: 10.7, nameSize: 26, align: 'left', margin: 58, gap: 13, head: 'plain', light: true, accent: 'green' },
  compact: { name: 'Compact', font: 'carlito', word: 'Calibri', base: 10.4, nameSize: 19, align: 'left', margin: 38, gap: 6.5, head: 'above', upper: true, accent: 'blue' },
};
export const ACCENTS = { black: '#111111', indigo: '#3730a3', navy: '#1e3a5f', teal: '#0f5f5c', maroon: '#7a1f33', plum: '#5b2a6e', orange: '#a8420a', green: '#2c5e2e', blue: '#1d4f91' };
export const SIZES = { small: 0.94, medium: 1, large: 1.07 };

export const ITEM = {
  education: () => ({ degree: '', school: '', from: '', to: '', score: '', coursework: '' }),
  skills: (group = '') => ({ group, items: '' }),
  projects: () => ({ name: '', tech: '', link: '', date: '', bullets: '' }),
  experience: () => ({ role: '', company: '', place: '', from: '', to: '', bullets: '' }),
  certifications: () => ({ name: '', issuer: '', date: '' }),
};

export function blank() {
  return {
    v: 1,
    basics: { name: '', headline: '', phone: '', email: '', city: '', linkedin: '', github: '', website: '' },
    photo: '', // a JPEG data URL; empty unless the student adds one
    summary: '',
    education: [ITEM.education()],
    skills: [ITEM.skills('Languages'), ITEM.skills('Frameworks'), ITEM.skills('Databases'), ITEM.skills('Tools')],
    projects: [ITEM.projects()],
    experience: [],
    certifications: [],
    achievements: '',
    positions: '',
    languages: '',
    order: [...DEFAULT_ORDER],
    style: { template: 'classic', accent: 'black', size: 'medium', fit: true },
  };
}

// Reads the size of a JPEG data URL. Only a normal colour JPEG in passport shape (35:45) is accepted,
// because the same bytes go straight into the PDF and Word files.
export const PHOTO = { w: 413, h: 531 };
export function jpegSize(src) {
  if (typeof src !== 'string' || src.length > 600e3 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(src)) return null;
  let a;
  try { a = atob(src.slice(23, 23 + 32000)); } catch { return null; }
  const u16 = (i) => (a.charCodeAt(i) << 8) | a.charCodeAt(i + 1);
  if (u16(0) !== 0xffd8) return null;
  for (let i = 2; i + 9 < a.length && a.charCodeAt(i) === 0xff;) {
    const m = a.charCodeAt(i + 1);
    if (m >= 0xc0 && m <= 0xc2) {
      const h = u16(i + 5), w = u16(i + 7);
      return a.charCodeAt(i + 4) === 8 && a.charCodeAt(i + 9) === 3 && w && h && Math.abs(w / h - 35 / 45) < 0.03 ? { w, h } : null;
    }
    i += 2 + u16(i + 2);
  }
  return null;
}
export const jpegBytes = (src) => Uint8Array.from(atob(src.slice(23)), (c) => c.charCodeAt(0));

const str = (v, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : '');
// Rebuild a saved or uploaded resume field by field, so a damaged or foreign file cannot break the page.
export function normalise(input) {
  const d = blank();
  if (!input || typeof input !== 'object') return d;
  for (const k of Object.keys(d.basics)) d.basics[k] = str(input.basics?.[k], 200);
  for (const k of ['summary', 'achievements', 'positions', 'languages']) d[k] = str(input[k]);
  for (const k of Object.keys(ITEM)) {
    if (!Array.isArray(input[k])) continue;
    d[k] = input[k].slice(0, 20).map((it) => {
      const o = ITEM[k]();
      for (const f of Object.keys(o)) o[f] = str(it?.[f]);
      return o;
    });
  }
  if (jpegSize(input.photo)) d.photo = input.photo;
  if (Array.isArray(input.order)) {
    const seen = [...new Set(input.order)].filter((k) => Object.hasOwn(SECTIONS, k));
    d.order = [...seen, ...DEFAULT_ORDER.filter((k) => !seen.includes(k))];
  }
  const s = input.style || {};
  if (Object.hasOwn(TEMPLATES, s.template)) d.style.template = s.template;
  if (Object.hasOwn(ACCENTS, s.accent)) d.style.accent = s.accent;
  if (Object.hasOwn(SIZES, s.size)) d.style.size = s.size;
  if (typeof s.fit === 'boolean') d.style.fit = s.fit;
  return d;
}

const has = (o) => Object.values(o).some((v) => v && v.trim());
export function isEmpty(d) {
  return !has(d.basics) && !d.summary.trim() && !d.education.some(has) && !d.projects.some(has) &&
    !d.experience.some(has) && !d.certifications.some(has) && !d.skills.some((s) => s.items.trim()) &&
    !d.achievements.trim() && !d.positions.trim() && !d.languages.trim();
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// "2026-06" -> "Jun 2026", "2026" -> "2026", "present" -> "Present"
export function fmtDate(v) {
  if (!v) return '';
  if (v === 'present') return 'Present';
  const m = /^(\d{4})(?:-(\d{2}))?$/.exec(v);
  if (!m) return '';
  return m[2] && MONTHS[+m[2] - 1] ? `${MONTHS[+m[2] - 1]} ${m[1]}` : m[1];
}
const range = (a, b) => [fmtDate(a), fmtDate(b)].filter(Boolean).join(' – ');

export const lines = (t) => t.split('\n').map((l) => l.replace(/^[\s•*·▪–-]+/, '').trim()).filter(Boolean);
const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();
export const showUrl = (u) => clean(u).replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
export function hrefOf(u) {
  const s = clean(u);
  if (!s || /\s/.test(s)) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return ''; // javascript:, data: and the like
  return 'https://' + s;
}

// Runs are {t: text, b: bold, h: link}. Blocks: name, headline, contact, heading, row, bullet, para.
export function buildBlocks(d) {
  const out = [];
  const b = d.basics;
  const r = (t, bold, h) => ({ t, b: !!bold, h: h || '' });
  if (clean(b.name)) out.push({ k: 'name', runs: [r(clean(b.name), true)] });
  if (clean(b.headline)) out.push({ k: 'headline', runs: [r(clean(b.headline))] });
  const contact = [];
  if (clean(b.phone)) contact.push(r(clean(b.phone), false, 'tel:' + b.phone.replace(/[^\d+]/g, '')));
  if (clean(b.email)) contact.push(r(clean(b.email), false, 'mailto:' + clean(b.email)));
  if (clean(b.city)) contact.push(r(clean(b.city)));
  for (const k of ['linkedin', 'github', 'website']) if (clean(b[k])) contact.push(r(showUrl(b[k]), false, hrefOf(b[k])));
  if (contact.length) out.push({ k: 'contact', items: contact });

  const bullets = (t) => lines(t).map((l) => ({ k: 'bullet', runs: [r(clean(l))] }));
  const make = {
    summary: () => (clean(d.summary) ? [{ k: 'para', runs: [r(clean(d.summary))] }] : []),
    education: () => d.education.filter(has).flatMap((e) => {
      const a = [];
      const lead = clean(e.degree) || clean(e.school);
      a.push({ k: 'row', runs: [r(lead, true)], right: range(e.from, e.to) });
      if (clean(e.degree) && (clean(e.school) || clean(e.score))) {
        a.push({ k: 'sub', runs: [r(clean(e.school) || clean(e.score))], right: clean(e.school) ? clean(e.score) : '' });
      } else if (clean(e.score)) a.push({ k: 'sub', runs: [r(clean(e.score))], right: '' });
      if (clean(e.coursework)) a.push({ k: 'para', runs: [r('Coursework: ', true), r(clean(e.coursework))] });
      return a;
    }),
    skills: () => d.skills.filter((s) => s.items.trim()).map((s) => ({
      k: 'para', runs: [...(clean(s.group) ? [r(clean(s.group) + ': ', true)] : []), r(clean(s.items).replace(/\s*,\s*/g, ', ').replace(/,\s*$/, ''))],
    })),
    projects: () => d.projects.filter(has).flatMap((p) => {
      const runs = [r(clean(p.name) || 'Project', true)];
      if (clean(p.tech)) runs.push(r(' | ' + clean(p.tech)));
      if (clean(p.link)) runs.push(r(' | '), r(showUrl(p.link), false, hrefOf(p.link)));
      return [{ k: 'row', runs, right: fmtDate(p.date) }, ...bullets(p.bullets)];
    }),
    experience: () => d.experience.filter(has).flatMap((e) => {
      const where = [clean(e.company), clean(e.place)].filter(Boolean).join(', ');
      const runs = [r(clean(e.role) || where, true)];
      if (clean(e.role) && where) runs.push(r(' | ' + where));
      return [{ k: 'row', runs, right: range(e.from, e.to) }, ...bullets(e.bullets)];
    }),
    certifications: () => d.certifications.filter(has).map((c) => ({
      k: 'bullet', runs: [r([clean(c.name), clean(c.issuer)].filter(Boolean).join(', ') + (fmtDate(c.date) ? ` (${fmtDate(c.date)})` : ''))],
    })),
    achievements: () => bullets(d.achievements),
    positions: () => bullets(d.positions),
    languages: () => (clean(d.languages) ? [{ k: 'para', runs: [r(lines(d.languages).join(', '))] }] : []),
  };
  for (const key of d.order) {
    const body = make[key]();
    if (body.length) out.push({ k: 'heading', key, runs: [r(SECTIONS[key], true)] }, ...body);
  }
  return out;
}

export function plainText(d) {
  return buildBlocks(d).map((b) => {
    if (b.k === 'contact') return b.items.map((i) => i.t).join(' | ');
    return (b.k === 'bullet' ? '• ' : '') + b.runs.map((x) => x.t).join('') + (b.right ? '  ' + b.right : '');
  }).join('\n');
}

export const fileName = (d, ext) =>
  (clean(d.basics.name).normalize('NFKD').replace(/[^A-Za-z0-9 ]/g, '').trim().split(/\s+/).filter(Boolean).join('-') || 'My') + '-Resume.' + ext;
