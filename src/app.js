import * as db from './store.js';
import { count } from './count.js';
import { cropPhoto } from './photo.js';
import { SECTIONS, ITEM, TEMPLATES, ACCENTS, SIZES, blank, normalise, isEmpty, plainText, fileName, lines } from '../shared/model.js';
import { layout } from '../shared/layout.js';
import { pageSvg, esc } from '../shared/svg.js';
import { checkResume, VERBS } from '../shared/check.js';
import { matchJob, bookFor, SKILLS, isTech } from '../shared/skills.js';
import { SAMPLES } from '../shared/samples.js';

const $ = (s, el = document) => el.querySelector(s);
const cfg = JSON.parse($('#ck-config').textContent);
let doc = db.openLast(); // {id, name, jd, data}
let data = doc.data;
const open = new Set(['basics']);
let current; // latest layout

// ---------- form ----------
const Y1 = 2005, Y2 = new Date().getFullYear() + 6;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const get = (path) => path.split('.').reduce((o, k) => o[k], data);
const put = (path, v) => { const k = path.split('.'), last = k.pop(); k.reduce((o, x) => o[x], data)[last] = v; };
const idOf = (path) => 'f-' + path.replace(/\./g, '-');

function field(path, label, o = {}) {
  const id = idOf(path), v = get(path);
  const hint = o.hint ? `<small id="${id}-h">${o.hint}</small>` : '';
  const attr = `id="${id}" data-path="${path}"${o.hint ? ` aria-describedby="${id}-h"` : ''} placeholder="${esc(o.ph || '')}"`;
  const input = o.rows
    ? `<textarea ${attr} rows="${o.rows}"${o.verbs ? ' data-verbs' : ''}>${esc(v)}</textarea>`
    : `<input ${attr} type="${o.type || 'text'}" value="${esc(v)}"${o.auto ? ` autocomplete="${o.auto}"` : ' autocomplete="off"'}${o.mode ? ` inputmode="${o.mode}"` : ''}${o.raw ? ' autocapitalize="none" spellcheck="false"' : ''}>`;
  const verbs = o.verbs ? `<div class="verbs" aria-label="Start a point with">${VERBS.slice(0, 9).map((w) => `<button type="button" data-verb="${w}" data-for="${id}">${w}</button>`).join('')}</div>` : '';
  return `<div class="f${o.wide ? ' wide' : ''}"><label for="${id}">${label}</label>${input}${verbs}${hint}</div>`;
}
function date(path, label, o = {}) {
  const v = get(path), id = idOf(path), [y, m] = v === 'present' ? ['present', ''] : v.split('-');
  const years = [];
  for (let i = Y2; i >= Y1; i--) years.push(`<option${String(i) === y ? ' selected' : ''}>${i}</option>`);
  return `<div class="f"><label for="${id}">${label}</label><div class="date" data-date="${path}">
    ${o.year ? '' : `<select data-m aria-label="${label}, month"><option value="">Month</option>${MONTHS.map((n, i) => { const k = String(i + 1).padStart(2, '0'); return `<option value="${k}"${k === m ? ' selected' : ''}>${n}</option>`; }).join('')}</select>`}
    <select data-y id="${id}"><option value="">Year</option>${o.present ? `<option value="present"${y === 'present' ? ' selected' : ''}>Present</option>` : ''}${years.join('')}</select></div></div>`;
}
function photoField() {
  return `<div class="f wide photo" id="photo">${data.photo ? `<img src="${esc(data.photo)}" alt="Your photo" width="56" height="72">` : ''}
    <div><b>Photo (optional)</b><small>Add a photo only if the employer asks for one. It is not uploaded to CodeKitab.</small>
    <button type="button" class="btn-s" data-photo="pick">${data.photo ? 'Change photo' : 'Add photo'}</button>${data.photo ? ' <button type="button" class="btn-s" data-photo="drop">Remove photo</button>' : ''}</div></div>`;
}
const POINTS = 'One point per line. Say what you built, with what, and the result in numbers.';
const forms = {
  basics: () => `<div class="grid">
    ${field('basics.name', 'Full name', { auto: 'name', ph: 'Riya Sharma' })}
    ${field('basics.headline', 'Job title you want', { ph: 'Software Developer (Fresher)' })}
    ${field('basics.phone', 'Phone', { type: 'tel', auto: 'tel', ph: '+91 98765 43210' })}
    ${field('basics.email', 'Email', { type: 'email', auto: 'email', ph: 'yourname@gmail.com', raw: 1 })}
    ${field('basics.city', 'City and state', { ph: 'Pune, Maharashtra' })}
    ${field('basics.linkedin', 'LinkedIn', { mode: 'url', ph: 'linkedin.com/in/yourname', raw: 1 })}
    ${field('basics.github', 'GitHub', { mode: 'url', ph: 'github.com/yourname', raw: 1 })}
    ${field('basics.website', 'Portfolio (optional)', { mode: 'url', ph: 'yourname.dev', raw: 1 })}
    ${photoField()}</div>`,
  summary: () => field('summary', 'Summary', { rows: 4, hint: 'Two or three lines: what you study, your main skills, the job you want.', ph: 'Final-year B.Tech Computer Science student with hands-on experience in…' }),
  education: () => list('education', 'course', (p) => `<div class="grid">
    ${field(p + '.degree', 'Degree or class', { ph: 'B.Tech, Computer Science' })}${field(p + '.school', 'College or school, city', { ph: 'ABC Institute of Technology, Pune' })}
    ${date(p + '.from', 'Start year', { year: 1 })}${date(p + '.to', 'Passing year', { year: 1 })}
    ${field(p + '.score', 'Marks', { ph: 'CGPA: 8.4/10 or 87%' })}${field(p + '.coursework', 'Main subjects (optional)', { ph: 'DBMS, Data Structures, OOP' })}</div>`, (e) => e.degree || e.school),
  skills: () => list('skills', 'skill group', (p) => `<div class="grid skill">
    ${field(p + '.group', 'Group', { ph: 'Languages' })}${field(p + '.items', 'Skills, separated by commas', { ph: 'Python, Java, SQL' })}</div>`, null),
  projects: () => list('projects', 'project', (p) => `<div class="grid">
    ${field(p + '.name', 'Project name', { ph: 'Library Management System' })}${field(p + '.tech', 'Tools or technologies used', { ph: 'Python, Django, MySQL' })}
    ${field(p + '.link', 'Link (optional)', { mode: 'url', ph: 'github.com/you/project', raw: 1 })}${date(p + '.date', 'Finished')}
    ${field(p + '.bullets', 'What you did', { rows: 4, wide: 1, verbs: 1, hint: POINTS, ph: 'Built a system to manage 3,000 books and 400 members' })}</div>`, (e) => e.name),
  experience: () => list('experience', 'internship or job', (p) => `<div class="grid">
    ${field(p + '.role', 'Your role', { ph: 'Web Development Intern' })}${field(p + '.company', 'Company', { ph: 'ABC Technologies' })}
    ${field(p + '.place', 'City or Remote', { ph: 'Remote' })}<span class="gap"></span>${date(p + '.from', 'Started')}${date(p + '.to', 'Ended', { present: 1 })}
    ${field(p + '.bullets', 'What you did', { rows: 4, wide: 1, verbs: 1, hint: POINTS, ph: 'Developed 6 pages in React for the company website' })}</div>`, (e) => e.role || e.company, 'No internship yet? Leave this out. Good projects matter more for freshers.'),
  certifications: () => list('certifications', 'certificate', (p) => `<div class="grid">
    ${field(p + '.name', 'Certificate', { ph: 'Responsive Web Design' })}${field(p + '.issuer', 'Given by', { ph: 'freeCodeCamp' })}${date(p + '.date', 'Date')}</div>`, (e) => e.name),
  achievements: () => field('achievements', 'Achievements', { rows: 3, hint: 'One per line: hackathons, contests, ranks, coding profiles.', ph: 'Won 1st prize in the college hackathon 2026 (40 teams)' }),
  positions: () => field('positions', 'Positions of responsibility', { rows: 3, hint: 'One per line: clubs, events, NSS, class representative.', ph: 'Led a team of 8 for the annual tech fest' }),
  languages: () => field('languages', 'Languages you speak', { ph: 'English, Hindi, Marathi' }),
};
const ic = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const UP = ic('<path d="m6 15 6-6 6 6"/>'), DOWN = ic('<path d="m6 9 6 6 6-6"/>'), BIN = ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>');

function list(key, noun, body, name, empty) {
  const items = data[key];
  return `${!items.length && empty ? `<p class="lead">${empty}</p>` : ''}${items.map((it, i) => `<div class="item"${name ? '' : ' data-slim'}>
    <div class="item-head"><b>${name ? esc(name(it) || `New ${noun}`) : ''}</b>
      ${i ? `<button type="button" class="ib" data-act="up" data-key="${key}" data-i="${i}" aria-label="Move this ${noun} up">${UP}</button>` : ''}
      ${i < items.length - 1 ? `<button type="button" class="ib" data-act="down" data-key="${key}" data-i="${i}" aria-label="Move this ${noun} down">${DOWN}</button>` : ''}
      <button type="button" class="ib" data-act="del" data-key="${key}" data-i="${i}" aria-label="Remove this ${noun}">${BIN}</button></div>
    ${body(`${key}.${i}`)}</div>`).join('')}
    <button type="button" class="add" data-act="add" data-key="${key}">Add ${/^[aeiou]/.test(noun) ? 'an' : 'a'} ${noun}</button>`;
}
function summaryOf(key) {
  const n = (a, f) => a.filter(f).length;
  if (key === 'basics') return data.basics.name.trim();
  if (key === 'skills') { const c = data.skills.flatMap((s) => s.items.split(',')).filter((s) => s.trim()).length; return c ? `${c} added` : ''; }
  if (ITEM[key]) { const c = n(data[key], (e) => Object.values(e).some((v) => v.trim())); return c ? `${c} added` : ''; }
  if (key === 'summary') return data.summary.trim() ? 'Written' : '';
  const c = lines(data[key]).length; return c ? 'Added' : '';
}
function section(key) {
  const all = ['basics', ...data.order], next = all[all.indexOf(key) + 1];
  const on = open.has(key), title = key === 'basics' ? 'Contact details' : SECTIONS[key];
  return `<section class="sec${on ? ' on' : ''}" data-key="${key}">
    <div class="sec-head"><button type="button" class="sec-t" aria-expanded="${on}" aria-controls="s-${key}" data-act="toggle" data-key="${key}"><i class="tick" aria-hidden="true"></i><h2>${title}</h2><span data-sum="${key}">${esc(summaryOf(key))}</span>${DOWN}</button>
    ${key === 'basics' ? '' : `<button type="button" class="grip" data-key="${key}" aria-label="Reorder ${title}: drag, or press the up and down arrow keys" title="Drag to reorder"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button>`}</div>
    <div class="sec-body" id="s-${key}"${on ? '' : ' hidden'}>${on ? forms[key]() + (next ? `<button type="button" class="btn next" data-act="next" data-from="${key}" data-key="${next}">Next: ${SECTIONS[next]}</button>` : '') : ''}</div></section>`;
}
const renderForm = () => { $('#form').innerHTML = section('basics') + data.order.map(section).join(''); };
const redraw = (key) => { $(`.sec[data-key="${key}"]`).outerHTML = section(key); };

// ---------- preview, checklist, job match ----------
const small = matchMedia('(max-width: 899px)'); // same width as in styles.css
let timer, saveWarned, started = false;
function changed() {
  clearTimeout(timer);
  timer = setTimeout(refresh, 90);
}
function save() {
  doc.data = data;
  if (!db.write(doc) && !saveWarned) { saveWarned = true; toast('This browser is not saving your work. Download a backup file before you leave.'); }
}
function refresh() {
  clearTimeout(timer);
  save();
  const empty = isEmpty(data);
  const shown = empty ? { ...SAMPLES['btech-cse'], style: data.style, photo: data.photo } : data;
  current = layout(shown);
  drawPages();
  $('#sheets').classList.toggle('ghost', empty);
  $('#example').hidden = !empty;
  for (const el of document.querySelectorAll('[data-sum]')) el.textContent = summaryOf(el.dataset.sum);
  renderBar();
  renderCheck(empty);
  renderJob();
  renderInterview();
  clearTimeout(pickTimer);
  pickTimer = setTimeout(renderPicker, 350);
}
// The section being edited, marked on the page. Only the preview shows it; files are made from `current`.
let editing = '';
function mark(key) { if (key !== editing) { editing = key; drawPages(); } }
function drawPages() {
  const n = current.pages.length;
  const sheets = current.pages.map((ops, i) => {
    const mine = editing && !isEmpty(data) ? ops.filter((o) => o.sec === editing && o.k === 'text') : [];
    const svg = pageSvg(current, i, `Resume preview, page ${i + 1} of ${n}`);
    if (!mine.length) return svg;
    const y1 = Math.min(...mine.map((o) => o.y - o.size)) - 3, y2 = Math.max(...mine.map((o) => o.y)) + 6, x = current.T.margin - 12;
    return svg.replace('</svg>', `<rect x="${x}" y="${y1}" width="4" height="${y2 - y1}" rx="2" fill="#fbb524"/></svg>`);
  });
  $('#sheets').innerHTML = sheets.join('');
  $('#pages').textContent = (n > 1 ? `${n} pages. ` : '') + (small.matches ? 'Tap the page to zoom' : 'Click any part to edit it');
  $('#live-open').innerHTML = pageSvg(current, 0, '').replace('role="img" aria-label=""', 'aria-hidden="true"');
}
function renderCheck(empty) {
  const list = empty ? [] : checkResume(data, current), todo = list.filter((c) => !c.ok);
  const badge = $('#n-check');
  badge.hidden = !todo.length; badge.textContent = todo.length;
  const row = (c) => c.ok ? `<li class="ok">${ic('<path d="m5 12 5 5L19 7"/>')}<span>${esc(c.text)}</span></li>`
    : `<li class="${c.must ? 'must' : 'todo'}"><span>${c.must ? '<b>Fix first</b> ' : ''}${esc(c.text)}</span><button type="button" class="link" data-go="${c.sec}">Go</button></li>`;
  $('#check').innerHTML = empty
    ? '<h2>Resume checklist</h2><p class="lead">Fill in your details, or choose a sample in Edit. Things to improve will be listed here.</p>'
    : `<h2>${todo.length ? `${todo.length} thing${todo.length === 1 ? '' : 's'} to improve` : 'Nothing left to fix'}</h2>
      <p class="lead">${todo.length ? 'The list updates as you type.' : 'Read it aloud once, then ask a friend to check the spelling.'}</p>
      <ul class="checks">${todo.sort((a, b) => b.must - a.must).map(row).join('')}</ul>
      <h3>Done</h3><ul class="checks">${list.filter((c) => c.ok).map(row).join('')}</ul>`;
}
const GROUP_ROW = { 'Programming languages': 'Languages', 'Frameworks and libraries': 'Frameworks', Databases: 'Databases', 'Tools and cloud': 'Tools', 'Data and analytics': 'Data', Concepts: 'Concepts', 'Business and marketing': 'Business', Engineering: 'Engineering', 'Teaching and healthcare': 'Professional', 'People skills': '' };
const bookLink = (b, campaign) => `${b.url}?utm_source=resume.codekitab.com&utm_medium=resume-builder&utm_campaign=${campaign}`;
let lastMatch = null;
function renderJob() {
  const jd = $('#jd').value, el = $('#job');
  lastMatch = null;
  if (jd.trim().length < 20) { el.innerHTML = ''; return; }
  const m = lastMatch = matchJob(data, jd);
  if (!m.total) { el.innerHTML = '<p class="lead">No known skills were found in this text. Paste the full job description, including the requirements.</p>'; return; }
  const all = Object.entries(m.groups).flatMap(([g, a]) => a.map((s) => ({ ...s, g })));
  const miss = all.filter((s) => !s.ok), ok = all.filter((s) => s.ok);
  const shown = new Set();
  el.innerHTML = `<h3 class="score">Your resume mentions ${m.have} of ${m.total} skills in this post</h3>
    ${miss.length ? `<h4>Not on your resume</h4><p class="lead">Add a skill only if you can answer questions on it.</p><ul class="miss">${miss.map((s) => {
      const b = bookFor(s.name, cfg.books), offer = b && !shown.has(b.title) && shown.add(b.title);
      return `<li><b>${esc(s.name)}</b>${s.g === 'People skills' ? '<span class="tip">Show it in a point</span>' : `<button type="button" class="btn-s" data-skill="${esc(s.name)}" data-group="${esc(s.g)}">I know this, add it</button>`}${offer ? `<a class="learn" target="_blank" rel="noopener" href="${esc(bookLink(b, 'job-match'))}">Learn it: ${esc(b.title)}, ₹${b.price}</a>` : ''}</li>`;
    }).join('')}</ul>` : ''}
    ${ok.length ? `<h4>Already there</h4><ul class="have">${ok.map((s) => `<li>${esc(s.name)}</li>`).join('')}</ul>` : ''}
    <p class="note">This looks for ${SKILLS.length} common skills and tools. Read the post yourself for anything else it asks for.</p>`;
}
// ---------- interview questions ----------
let bank, more = false;
async function renderInterview() {
  const el = $('#interview');
  if ($('#app').dataset.view !== 'interview') return;
  if (!bank) { try { bank = await import('../shared/questions.js'); } catch { el.innerHTML = '<p class="lead">The questions did not load. Check your internet connection and open this tab again.</p>'; return; } }
  if (isEmpty(data)) { el.innerHTML = '<p class="lead">Fill in your skills and projects first. Questions about them will appear here.</p>'; return; }
  const openQ = new Set([...el.querySelectorAll('details[open] summary')].map((x) => x.textContent));
  const { own, groups } = bank.questionsFor(data, doc.jd), used = new Set();
  const qa = ([q, a]) => `<details${openQ.has(q) ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`;
  const shownGroups = more ? groups : groups.slice(0, 4);
  el.innerHTML = `<h3>About you and your work</h3><div class="faq">${own.map(qa).join('')}</div>
    ${shownGroups.map((g) => {
      const b = bookFor(g.skill, cfg.books), offer = b && !used.has(b.title) && used.add(b.title);
      return `<h3>${esc(g.skill)}${g.asked ? ' <span class="asked">in the job post</span>' : ''}</h3><div class="faq">${(more ? g.list : g.list.slice(0, 2)).map(qa).join('')}</div>${offer ? `<a class="learn" target="_blank" rel="noopener" href="${esc(bookLink(b, 'interview'))}">Go deeper: ${esc(b.title)}, ₹${b.price}</a>` : ''}`;
    }).join('')}
    ${!more && groups.length ? '<button type="button" class="add" data-more>Show more questions</button>' : ''}
    <p class="note">These are common questions with short answers to revise from. Say them in your own words, with an example from your work.</p>`;
}
function addSkill(name, group) {
  const want = GROUP_ROW[group] || 'Other';
  let r = data.skills.find((s) => s.group.trim().toLowerCase() === want.toLowerCase());
  if (!r) { r = data.skills.find((s) => !s.group.trim() && !s.items.trim()); if (r) r.group = want; else data.skills.push(r = { group: want, items: '' }); }
  r.items = [r.items.trim().replace(/,$/, ''), name].filter(Boolean).join(', ');
  if (open.has('skills')) redraw('skills');
  refresh();
  toast(`${name} added to ${r.group}`);
}

// Design picker: a small live page for each design, drawn from the resume itself
let pickTimer, shownDesign;
// Bring the chosen design into view when it changes, for example after opening a sample
function showDesign(move = true) {
  const el = $('#designs'), mine = $('#designs :checked')?.closest('.design');
  if (!mine?.offsetHeight || data.style.template === shownDesign) return;
  shownDesign = data.style.template;
  if (move) { el.scrollTop = mine.offsetTop - 14; el.scrollLeft = mine.offsetLeft - 14; }
}
function renderPicker() {
  clearTimeout(pickTimer);
  const shown = isEmpty(data) ? { ...SAMPLES['btech-cse'], photo: data.photo } : data, s = data.style;
  const el = $('#designs'), at = el.scrollLeft, down = el.scrollTop, focus = el.contains(document.activeElement);
  el.innerHTML = Object.entries(TEMPLATES).map(([k, t]) => {
    const l = layout({ ...shown, style: { ...s, template: k, accent: k === s.template ? s.accent : t.accent } });
    return `<label class="design"><input type="radio" name="template" value="${k}"${k === s.template ? ' checked' : ''}><span class="mini">${pageSvg(l, 0, '').replace('role="img" aria-label=""', 'aria-hidden="true"')}</span><span class="dn">${t.name}</span></label>`;
  }).join('');
  el.scrollLeft = at; el.scrollTop = down;
  showDesign(!focus);
  if (focus) el.querySelector(':checked').focus();
}
function renderTools() {
  const s = data.style;
  const radio = (name, v, label, extra = '') => `<label class="${name === 'accent' ? 'dot' : 'seg'}"${extra}><input type="radio" name="${name}" value="${v}"${s[name] === v ? ' checked' : ''}><span>${label}</span></label>`;
  $('#tools').innerHTML = `<fieldset><legend>Colour</legend>${Object.entries(ACCENTS).map(([k, c]) => radio('accent', k, `<span class="sr">${k}</span>`, ` style="--c:${c}" title="${k}"`)).join('')}</fieldset>
    <fieldset><legend>Text</legend>${Object.keys(SIZES).map((k) => radio('size', k, `<span aria-hidden="true">${{ small: 'S', medium: 'M', large: 'L' }[k]}</span><span class="sr">${k}</span>`)).join('')}</fieldset>
    <label class="fit"><input type="checkbox" id="fit"${s.fit ? ' checked' : ''}> Fit to one page</label>`;
}

// ---------- views ----------
function view(v) {
  if (v === 'preview' && !small.matches) v = 'edit';
  $('#app').dataset.view = v;
  showLive(); showDesign();
  for (const t of document.querySelectorAll('.views button')) t.setAttribute('aria-selected', t.dataset.view === v);
  if (small.matches) scrollTo(0, 0);
  if (v === 'interview') { renderInterview(); count('interview'); }
}
small.addEventListener('change', () => { zoom(false); view($('#app').dataset.view); drawPages(); });
// A small live page in the corner while typing on a phone. It stays above the keyboard.
let liveOff = false;
function showLive() { $('#live').hidden = liveOff || !small.matches || $('#app').dataset.view !== 'edit'; }
const vv = window.visualViewport;
const lift = () => document.documentElement.style.setProperty('--kb', Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px');
if (vv) { vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift); }
function zoom(on) {
  $('#sheets').classList.toggle('zoom', on);
  const b = $('#btn-zoom'); b.textContent = on ? 'Show whole page' : 'Zoom in'; b.setAttribute('aria-pressed', on);
}
function go(sec) {
  if (sec === 'design') { view('preview'); return; }
  view('edit');
  open.add(sec); redraw(sec);
  const el = $(`.sec[data-key="${sec}"]`);
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', panel = $('#p-edit');
  if (small.matches) el.scrollIntoView({ block: 'start', behavior });
  else panel.scrollTop += el.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8; // the form only, not the window
  mark(sec);
  el.querySelector('input, textarea')?.focus({ preventScroll: true });
}
let toastTimer;
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button">Undo</button>' : ''}`;
  if (undo) t.lastChild.onclick = () => { undo(); t.classList.remove('show'); };
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), undo ? 8000 : 3500);
}
function show(next) { // draw another resume
  doc = next; data = doc.data; db.setCurrent(doc.id);
  $('#jd').value = doc.jd;
  renderForm(); renderTools(); refresh(); renderPicker();
}
const untouched = () => { // still blank, or a sample nobody has edited
  const bare = ({ style, ...d }) => JSON.stringify(d);
  return (isEmpty(data) && !data.photo) || Object.values(SAMPLES).some((x) => bare(x) === bare(data));
};
// Bring in a sample or a backup: never over someone's own work
function bring(next, name, msg) {
  if (untouched()) { doc.data = next; doc.name = name; show(doc); toast(msg); return; }
  if (full()) return;
  const from = doc.id;
  save();
  const made = db.create({ data: next, name });
  show(made);
  toast(msg + ' Your other resume is saved.', () => { db.remove(made.id); show(db.read(from)); });
}
const full = () => db.ids().length >= db.MAX && (toast(`You can keep ${db.MAX} resumes. Delete one first.`), true);

// ---------- the list of resumes ----------
function renderBar() {
  const l = db.ids().map((id) => (id === doc.id ? doc : db.read(id))).filter(Boolean);
  const seen = {};
  $('#mine').innerHTML = l.map((x) => { const t = db.titleOf(x), n = seen[t] = (seen[t] || 0) + 1; return `<option value="${x.id}"${x.id === doc.id ? ' selected' : ''}>${esc(t)}${n > 1 ? ` (${n})` : ''}</option>`; }).join('');
}
function barAction(act) {
  if (act === 'new' || act === 'copy') {
    if (act === 'new' && isEmpty(data)) { toast('This resume is still empty. Start here.'); $('#f-basics-name')?.focus(); return; }
    if (full()) return;
    save();
    const made = act === 'new' ? db.create({ data: { ...blank(), style: { ...data.style } } }) : db.create({ data: structuredClone(data), jd: '', name: (db.titleOf(doc) + ' copy').slice(0, 60) });
    if (act === 'new') { made.data.basics = { ...data.basics, headline: '' }; made.data.education = structuredClone(data.education); } // the parts that never change between jobs
    open.clear(); open.add('basics');
    show(made);
    toast(act === 'new' ? 'New resume started with your contact details and education.' : 'Copy made. Change it for another job.');
    count('resume2');
  } else if (act === 'name') {
    dlg.innerHTML = `${X}<h2 id="dlg-t">Name this resume</h2><p class="lead">Only you see this name. For example: Java jobs.</p>
      <form method="dialog" id="name-form"><label class="sr" for="new-name">Name</label><input id="new-name" maxlength="60" value="${esc(db.titleOf(doc))}" autocomplete="off"><button class="btn btn-go">Save name</button></form>`;
    dlg.showModal(); $('#new-name').select();
  } else if (act === 'drop') {
    const gone = { ...doc, data: structuredClone(data) }, name = db.titleOf(doc);
    const at = db.remove(doc.id), next = db.ids()[Math.max(0, at - 1)];
    show((next && db.read(next)) || db.create());
    toast(`Deleted ${name}`, () => { const spare = doc; const drop = isEmpty(spare.data) && spare.id !== gone.id; db.restore(gone, at); if (drop) db.remove(spare.id); show(gone); });
  }
}

// ---------- photo ----------
function setPhoto(src) {
  data.photo = src;
  const el = $('#photo');
  if (el) { el.outerHTML = photoField(); $('#photo [data-photo]').focus(); }
  refresh(); renderPicker();
}
async function pickPhoto(file) {
  const target = doc.id;
  try {
    const src = await cropPhoto(file, dlg, X);
    if (!src || doc.id !== target) return;
    setPhoto(src); toast('Photo added'); count('photo');
  } catch (e) { console.error(e); if (dlg.open) dlg.close(); toast('That photo could not be opened. Try a JPG or PNG photo.'); }
}

// ---------- download ----------
const dlg = $('#dlg');
const X = `<button type="button" class="ib x" data-close aria-label="Close">${ic('<path d="m6 6 12 12M18 6 6 18"/>')}</button>`;
// Phones can hand the PDF straight to WhatsApp or email. The file is made as the dialog opens,
// because browsers only allow sharing right at the tap.
const canShare = (() => { try { return !!navigator.canShare?.({ files: [new File(['x'], 'a.pdf', { type: 'application/pdf' })] }); } catch { return false; } })();
let ready = null;
const metaOf = () => ({ title: `${data.basics.name.trim() || 'My'} - Resume`, author: data.basics.name.trim() });
async function buildPdf() {
  const [{ makePdf }, f] = await Promise.all([import('./pdf.js'), fonts(current.font)]);
  return makePdf(current, metaOf(), f);
}
const FRIENDS = 'https://wa.me/?text=' + encodeURIComponent('I made my resume here for free. PDF and Word, no login: https://resume.codekitab.com/?utm_source=whatsapp&utm_medium=share&utm_campaign=friends');
function askDownload() {
  refresh();
  if (isEmpty(data)) { view('edit'); toast('Add your details or choose a sample first.'); $('#f-basics-name')?.focus(); return; }
  const must = checkResume(data, current).filter((c) => !c.ok && c.must);
  dlg.innerHTML = `${X}<h2 id="dlg-t">Download your resume</h2>
    ${must.length ? `<div class="warn"><b>Before you apply</b><ul>${must.slice(0, 4).map((c) => `<li>${esc(c.text)}</li>`).join('')}</ul></div>` : ''}
    <div class="choices"><button type="button" class="btn btn-go" data-dl="pdf">PDF<small>Best for email and most portals</small></button>
    <button type="button" class="btn btn-line" data-dl="docx">Word<small>When a portal asks for .docx. Colours are simpler</small></button></div>
    ${canShare ? '<button type="button" class="btn btn-line wide-btn" data-share disabled>Send PDF on WhatsApp or email</button>' : ''}
    <p class="note">Saved as ${esc(fileName(data, 'pdf'))}</p>`;
  if (!dlg.open) dlg.showModal();
  ready = null;
  if (canShare) buildPdf().then((b) => { ready = new File([b], fileName(data, 'pdf'), { type: 'application/pdf' }); const s = $('[data-share]'); if (s) s.disabled = false; }, () => $('[data-share]')?.remove());
}
async function sharePdf() {
  try { await navigator.share({ files: [ready] }); count('share', 'design:' + data.style.template); done(ready.name, 'is ready to send'); }
  catch (e) { if (e.name !== 'AbortError') toast('Sharing did not work. Download the PDF and attach it instead.'); }
}
function saveAs(bytes, type, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bytes], { type }));
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
}
const fontCache = {};
async function fonts(f) {
  return (fontCache[f] ||= Promise.all(['R', 'B'].map(async (s) => {
    const r = await fetch(`/fonts/${f}-${s}.ttf`);
    if (!r.ok) throw new Error('font ' + r.status);
    return new Uint8Array(await r.arrayBuffer());
  })).then(([R, B]) => ({ R, B })).catch((e) => { delete fontCache[f]; throw e; }));
}
function nextBook() {
  const miss = Object.values(lastMatch?.groups || {}).flat().filter((s) => !s.ok).map((s) => s.name);
  for (const s of miss) { const b = bookFor(s, cfg.books); if (b) return { b, why: `The job post asks for ${s}, and your resume does not mention it yet.` }; }
  if (!isTech(data)) return null;
  const has = plainText(data).toLowerCase();
  for (const [s, test] of [['Data Structures and Algorithms', /\bdsa\b|data structures/], ['SQL', /\bsql\b/]]) {
    const b = bookFor(s, cfg.books);
    if (b && !test.test(has)) return { b, why: `${s} questions come up in many fresher interviews, and it is not on your resume.` };
  }
  for (const s of ['Java', 'Python', 'JavaScript', 'C++', 'SQL']) {
    const b = bookFor(s, cfg.books);
    if (b && matchJob(data, s + ' developer').have) return { b, why: `${s} is on your resume, so expect interview questions on it.` };
  }
  return cfg.books[0] && { b: cfg.books[0], why: 'Revise the basics before your interview.' };
}
function done(file, what) {
  const n = nextBook();
  dlg.innerHTML = `${X}<h2 id="dlg-t">${esc(file)} ${what}</h2>
    <p class="lead">Open it once and check every line before you send it.</p>
    <button type="button" class="btn btn-go wide-btn" data-questions>See interview questions</button>
    ${n ? `<a class="offer" target="_blank" rel="noopener" href="${esc(bookLink(n.b, 'after-download'))}">${n.b.image ? `<img src="${esc(n.b.image)}" alt="" width="84" height="112">` : ''}<span><b>${esc(n.b.title)}</b><span>${esc(n.why)}</span><span class="price">₹${n.b.price}${n.b.mrp ? ` <s>₹${n.b.mrp}</s>` : ''}</span><i>See the book</i></span></a>` : ''}
    <div class="after"><a href="${FRIENDS}" target="_blank" rel="noopener">Tell friends on WhatsApp</a>
    ${isTech(data) ? '<a href="https://run.codekitab.com/?utm_source=resume.codekitab.com&utm_medium=resume-builder&utm_campaign=after-download" target="_blank" rel="noopener">Practise coding in the free compiler</a>' : ''}
    <button type="button" class="link" data-again>Download in another format</button></div>`;
}
async function download(kind, btn) {
  btn.disabled = true;
  try {
    if (kind === 'pdf') saveAs(await buildPdf(), 'application/pdf', fileName(data, 'pdf'));
    else saveAs((await import('./docx.js')).makeDocx(current, metaOf()), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', fileName(data, 'docx'));
    count('download:' + kind, 'design:' + data.style.template);
    done(fileName(data, kind), 'is downloading');
  } catch (e) {
    console.error(e);
    btn.disabled = false;
    toast('The download did not start. Check your internet connection and try again.');
  }
}

// ---------- events ----------
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.path) {
    put(t.dataset.path, t.value); changed();
    if (!started) { started = true; count('start'); }
    const head = t.closest('.item:not([data-slim])')?.querySelector('.item-head b');
    if (head && t === t.closest('.item').querySelector('input') && t.value.trim()) head.textContent = t.value;
  } else if (t.id === 'jd') { doc.jd = t.value; changed(); }
});
document.addEventListener('change', (e) => {
  const t = e.target, d = t.closest('[data-date]');
  if (d) {
    const y = $('[data-y]', d).value, m = $('[data-m]', d)?.value;
    if (m && !y) return; // wait for the year
    put(d.dataset.date, !y ? '' : y === 'present' || !m ? y : `${y}-${m}`); changed();
  } else if (t.name === 'template') {
    data.style.template = t.value; data.style.accent = TEMPLATES[t.value].accent;
    refresh(); renderPicker(); renderTools();
  } else if (t.closest('#tools')) {
    if (t.id === 'fit') data.style.fit = t.checked; else data.style[t.name] = t.value;
    refresh();
  } else if (t.id === 'sample' && t.value) {
    count('sample:' + t.value);
    bring(structuredClone(SAMPLES[t.value]), '', 'Sample opened. Replace the details with your own.');
    t.value = '';
  } else if (t.id === 'mine') {
    save(); const n = db.read(t.value); if (n) show(n);
  } else if (t.id === 'photo-file' && t.files[0]) {
    pickPhoto(t.files[0]); t.value = '';
  } else if (t.id === 'file' && t.files[0]) {
    t.files[0].text().then((s) => {
      const j = JSON.parse(s);
      if (!j || !j.basics) throw new Error('not a backup');
      bring(normalise(j), '', 'Backup opened.');
    }).catch(() => toast('That file is not a CodeKitab resume backup.')).finally(() => { t.value = ''; });
  }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (e.target === dlg) return dlg.close();
  if (!b) return;
  const { act, key, i } = b.dataset;
  if (b.matches('.views button')) view(b.dataset.view);
  else if (b.id === 'btn-zoom') zoom(!$('#sheets').classList.contains('zoom'));
  else if (b.id === 'live-open') view('preview');
  else if (b.id === 'live-close') { liveOff = true; showLive(); }
  else if (act === 'next') { open.delete(b.dataset.from); redraw(b.dataset.from); go(key); }
  else if (act === 'toggle') {
    open.has(key) ? open.delete(key) : open.add(key);
    redraw(key); $(`.sec[data-key="${key}"] .sec-t`).focus();
  } else if (act === 'add') {
    data[key].push(ITEM[key]()); redraw(key); changed();
    $(`#f-${key}-${data[key].length - 1}-${Object.keys(ITEM[key]())[0]}`)?.focus();
  } else if (act === 'del') {
    const was = structuredClone(data[key]), empty = !Object.values(data[key][i]).some((v) => v.trim());
    data[key].splice(+i, 1); redraw(key); changed();
    $(`.sec[data-key="${key}"] .add`).focus();
    if (!empty) toast('Removed', () => { data[key] = was; if ($(`.sec[data-key="${key}"]`)) redraw(key); refresh(); });
  } else if (act === 'up' || act === 'down') {
    const a = data[key], j = +i + (act === 'up' ? -1 : 1);
    [a[i], a[j]] = [a[j], a[i]]; redraw(key); changed();
    $(`.sec[data-key="${key}"] .item:nth-of-type(${j + 1}) .ib`)?.focus();
  } else if (b.dataset.verb) {
    const ta = document.getElementById(b.dataset.for);
    const v = ta.value.replace(/\s+$/, '');
    ta.value = (v ? v + '\n' : '') + b.dataset.verb + ' ';
    ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    put(ta.dataset.path, ta.value); changed();
  } else if (b.dataset.go) go(b.dataset.go);
  else if (b.dataset.skill) addSkill(b.dataset.skill, b.dataset.group);
  else if (b.id === 'btn-download' || 'again' in b.dataset) askDownload();
  else if ('share' in b.dataset) sharePdf();
  else if (b.dataset.dl) download(b.dataset.dl, b);
  else if ('more' in b.dataset) { more = true; renderInterview(); }
  else if ('questions' in b.dataset) { dlg.close(); view('interview'); }
  else if (b.dataset.photo === 'pick') $('#photo-file').click();
  else if (b.dataset.photo === 'drop') { const was = data.photo, id = doc.id; setPhoto(''); toast('Photo removed', () => { if (doc.id === id) setPhoto(was); }); }
  else if (b.dataset.bar) barAction(b.dataset.bar);
  else if ('close' in b.dataset) dlg.close();
  else if (b.id === 'btn-save') { saveAs(JSON.stringify(data, null, 1), 'application/json', fileName(data, 'json').replace('.json', '-backup.json')); toast('Backup file downloaded'); }
  else if (b.id === 'btn-open') $('#file').click();
  else if (b.id === 'btn-clear') { if (isEmpty(data) && !data.photo) toast('It is already empty.'); else { const was = data, n = blank(); n.style = { ...data.style }; doc.data = n; show(doc); toast('Cleared', () => { doc.data = was; show(doc); }); } }
});

// Reorder sections: drag the grip, or use the arrow keys on it
function moveSection(key, to) {
  const o = data.order, from = o.indexOf(key);
  if (to < 0 || to >= o.length || to === from) return false;
  o.splice(from, 1); o.splice(to, 0, key);
  return true;
}
document.addEventListener('keydown', (e) => {
  const g = e.target.closest?.('.grip');
  if (!g || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const key = g.dataset.key;
  if (moveSection(key, data.order.indexOf(key) + (e.key === 'ArrowUp' ? -1 : 1))) { renderForm(); changed(); $(`.grip[data-key="${key}"]`).focus(); }
});
document.addEventListener('pointerdown', (e) => {
  const g = e.target.closest('.grip');
  if (!g || e.button) return;
  e.preventDefault();
  const el = g.closest('.sec'), form = $('#form');
  const scroller = small.matches ? document.scrollingElement : $('#p-edit');
  form.classList.add('dragging'); el.classList.add('held');
  let y = e.clientY, raf;
  const step = () => { // scroll when held near the top or bottom
    if (y < 110) scroller.scrollTop -= 8; else if (y > innerHeight - 110) scroller.scrollTop += 8;
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  const move = (ev) => {
    y = ev.clientY;
    const others = [...form.querySelectorAll('.sec:not([data-key="basics"]):not(.held)')];
    const after = others.find((o) => { const r = o.getBoundingClientRect(); return y < r.top + r.height / 2; });
    if (after) { if (after.previousElementSibling !== el) form.insertBefore(el, after); } else if (form.lastElementChild !== el) form.append(el);
  };
  const end = () => {
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
    form.classList.remove('dragging'); el.classList.remove('held');
    data.order = [...form.querySelectorAll('.sec')].map((s) => s.dataset.key).filter((k) => k !== 'basics');
    refresh();
  };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
$('#sheets').addEventListener('click', (e) => {
  if (small.matches) { zoom(!$('#sheets').classList.contains('zoom')); return; }
  const svg = e.target.closest('svg');
  if (!svg || isEmpty(data)) return;
  const r = svg.getBoundingClientRect(), y = ((e.clientY - r.top) / r.height) * 841.89;
  const ops = current.pages[[...$('#sheets').children].indexOf(svg)].filter((o) => o.k === 'text');
  if (ops.length) go(ops.reduce((a, o) => (Math.abs(o.y - o.size / 2 - y) < Math.abs(a.y - a.size / 2 - y) ? o : a)).sec);
});
document.addEventListener('focusin', (e) => {
  const key = e.target.closest('.sec')?.dataset.key;
  if (key) mark(key);
});
addEventListener('pagehide', save);
document.addEventListener('submit', (e) => { if (e.target.id === 'name-form') { doc.name = $('#new-name').value.trim(); refresh(); } });
// Another tab changed or deleted this resume: follow it rather than overwrite it
addEventListener('storage', (e) => {
  if (e.key === db.keyOf(doc.id)) { clearTimeout(timer); show(e.newValue ? db.read(doc.id) : db.openLast()); } else if (e.key === 'ck-list') renderBar();
});

$('#jd').value = doc.jd;
renderForm(); renderTools(); refresh(); renderPicker(); showLive();
const want = new URLSearchParams(location.search).get('sample');
if (want && Object.hasOwn(SAMPLES, want)) {
  history.replaceState(null, '', location.pathname);
  count('sample:' + want);
  bring(structuredClone(SAMPLES[want]), '', 'Sample opened. Replace the details with your own.');
}
