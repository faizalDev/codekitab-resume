// HTML for the builder page and the sample pages.
import { esc, pageSvg } from '../shared/svg.js';
import { layout } from '../shared/layout.js';
import { SAMPLES } from '../shared/samples.js';
import { TEMPLATES } from '../shared/model.js';
import { PAGES, GROUPS, HOME_FAQ } from '../shared/pages.js';
import { GUIDES, UPDATED } from '../shared/guides.js';
import { questionsFor } from '../shared/questions.js';
import { lines } from '../shared/model.js';

const icon = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  down: icon('<path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14"/>'),
  book: icon('<path d="M4 19.5V5a2 2 0 0 1 2-2h14v18H6.5a2.5 2.5 0 0 1 0-5H20"/>'),
  lock: icon('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
};
const utm = (c, m = 'resume-builder') => `utm_source=resume.codekitab.com&utm_medium=${m}&utm_campaign=${encodeURIComponent(c)}`;

const head = ({ title, desc, url, site, v, ld }) => `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CodeKitab">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${site}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#17153b">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/styles.css?v=${v}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>`;

const top = (store, action) => `<header class="top">
  <a class="brand" href="/" aria-label="CodeKitab Resume Builder"><img src="/logo-dark.svg" alt="CodeKitab" width="111" height="32"><span>Resume</span></a>
  <nav aria-label="Main"><a href="/#samples">Samples</a><a href="https://run.codekitab.com/?${utm('header')}">Compiler</a><a href="${store}/collections/all?${utm('header')}">Books</a></nav>
  ${action}
</header>`;

const foot = (store) => `<footer class="foot">
  <nav aria-label="Guides">${GUIDES.map((g) => `<a href="/${g.slug}">${esc(g.label)}</a>`).join('')}</nav>
  <nav aria-label="Resume samples">${PAGES.map((p) => `<a href="/${p.slug}">${esc(p.label)}</a>`).join('')}</nav>
  <p><a href="${store}?${utm('footer')}">CodeKitab</a>: programming books for Indian students. <a href="https://run.codekitab.com/?${utm('footer')}">Free online compiler</a></p>
</footer>`;

const faq = (list) => `<div class="faq">${list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const faqLd = (list) => ({ '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const rupee = (n) => '₹' + n.toLocaleString('en-IN');
export const bookCard = (b, campaign) => `<a class="book" href="${esc(b.url)}?${esc(utm(campaign))}">
  ${b.image ? `<img src="${esc(b.image)}" alt="" width="84" height="112" loading="lazy">` : ''}
  <span><b>${esc(b.title)}</b><span class="price">${rupee(b.price)}${b.mrp ? ` <s>${rupee(b.mrp)}</s>` : ''}</span><i>See the book</i></span></a>`;

const gallery = (list = PAGES) => `<ul class="gallery">${list.map((p) => {
  const s = SAMPLES[p.sample];
  return `<li><a href="/${p.slug}"><img src="/samples/${p.sample}.svg" alt="${esc(p.label)} resume sample" width="298" height="421" loading="lazy"><b>${esc(p.label)}</b><span>${TEMPLATES[s.style.template].name} design</span></a></li>`;
}).join('')}</ul>`;
const org = (site, store) => ({ '@type': 'Organization', name: 'CodeKitab', url: store, logo: site + '/apple-touch-icon.png' });
const crumbs = (site, name, url) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Resume builder', item: site + '/' }, { '@type': 'ListItem', position: 2, name, item: url }] });
const trail = (name) => `<nav class="trail" aria-label="Breadcrumb"><a href="/">Resume builder</a> <span aria-hidden="true">/</span> ${esc(name)}</nav>`;
// The brand is added only while the title still fits in a search result
const titled = (t) => (t.length <= 47 ? t + ' | CodeKitab' : t);
const guideLinks = (skip) => `<ul class="guides">${GUIDES.filter((g) => g !== skip).map((g) => `<li><a href="/${g.slug}"><b>${esc(g.h1)}</b></a><span>${esc(g.desc)}</span></li>`).join('')}</ul>`;
const allSamples = () => GROUPS.map((g) => `<h3>${g}</h3>${gallery(PAGES.filter((p) => p.group === g))}`).join('');

export function homePage({ site, store, books, v }) {
  const title = 'Free ATS-Friendly Resume Builder for Students | CodeKitab';
  const desc = 'Free resume maker for freshers. Make a one-page resume on your phone and download it as PDF or Word. 9 ATS-friendly designs and job match. No login.';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: 'CodeKitab Resume Builder', url: site + '/', inLanguage: 'en-IN' },
    { '@type': 'WebApplication', name: 'CodeKitab Resume Builder', url: site + '/', description: desc, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: 'en-IN', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, publisher: org(site, store) },
    faqLd(HOME_FAQ)] };
  return `${head({ title, desc, url: site + '/', site, v, ld })}
<body>
${top(store, `<button class="btn btn-go" id="btn-download">${I.down}Download</button>`)}
<div class="intro">
  <h1>Free ATS-friendly resume builder for students</h1>
  <p>${I.lock}No login. Your details stay on this device.</p>
</div>
<main class="app" id="app" data-view="edit">
  <div class="views" role="tablist" aria-label="Resume builder">
    <button role="tab" data-view="edit" id="tab-edit" aria-controls="p-edit" aria-selected="true">${icon('<path d="M4 20h4L19 9l-4-4L4 16z"/>')}Edit</button>
    <button role="tab" data-view="preview" id="tab-preview" aria-controls="p-preview" aria-selected="false" class="only-small">${icon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>')}Preview</button>
    <button role="tab" data-view="check" id="tab-check" aria-controls="p-check" aria-selected="false">${icon('<path d="m4 12 5 5L20 6"/>')}Checklist<em id="n-check" hidden></em></button>
    <button role="tab" data-view="job" id="tab-job" aria-controls="p-job" aria-selected="false">${icon('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>')}Job match</button>
    <button role="tab" data-view="interview" id="tab-interview" aria-controls="p-interview" aria-selected="false">${icon('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>')}Interview</button>
  </div>
  <section class="panel" id="p-edit" role="tabpanel" aria-labelledby="tab-edit">
    <div class="mine"><label for="mine">Your resume</label><select id="mine"></select>
      <div><button class="btn-s" data-bar="new">New</button><button class="btn-s" data-bar="copy">Copy</button><button class="btn-s" data-bar="name">Rename</button><button class="btn-s" data-bar="drop">Delete</button></div></div>
    <div class="start" id="start">
      <label for="sample">Open a sample</label>
      <select id="sample"><option value="">Choose one</option>${GROUPS.map((g) => `<optgroup label="${g}">${PAGES.filter((p) => p.group === g).map((p) => `<option value="${p.sample}">${esc(p.label)}</option>`).join('')}</optgroup>`).join('')}</select>
    </div>
    <div id="form"></div>
    <div class="files">
      <button class="link" id="btn-save">Download a backup file</button>
      <button class="link" id="btn-open">Open a backup file</button>
      <button class="link" id="btn-clear">Clear everything</button>
      <input type="file" id="file" accept="application/json,.json" hidden>
      <input type="file" id="photo-file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Choose a photo">
    </div>
  </section>
  <section class="panel" id="p-check" role="tabpanel" aria-labelledby="tab-check"><div id="check"></div></section>
  <section class="panel" id="p-job" role="tabpanel" aria-labelledby="tab-job">
    <h2>Compare with a job post</h2>
    <p class="lead">Paste the job description. You will see which of its skills your resume already mentions.</p>
    <label class="sr" for="jd">Job description</label>
    <textarea id="jd" rows="8" placeholder="Paste the job description here"></textarea>
    <div id="job" aria-live="polite"></div>
  </section>
  <section class="panel" id="p-interview" role="tabpanel" aria-labelledby="tab-interview">
    <h2>Questions you may be asked</h2>
    <p class="lead">Based on the skills and projects on your resume. Try to answer before you open one.</p>
    <div id="interview"></div>
  </section>
  <section class="desk" id="p-preview" role="tabpanel" aria-label="Preview">
    <div class="designs" id="designs" role="radiogroup" aria-label="Design"></div>
    <div class="tools" id="tools"></div>
    <p class="example" id="example" hidden>Example resume. Yours appears here as you type.</p>
    <div class="pagebar"><span id="pages"></span><button type="button" id="btn-zoom" aria-pressed="false">Zoom in</button></div>
    <div class="sheets" id="sheets"></div>
  </section>
</main>
<div class="live" id="live" hidden><button type="button" id="live-open" aria-label="Open the full preview"></button><button type="button" id="live-close" aria-label="Hide the small preview">${icon('<path d="m6 6 12 12M18 6 6 18"/>')}</button></div>
<div class="more">
  <section id="samples"><h2>Fresher resume samples</h2><p class="lead">${PAGES.length} complete one-page resumes in ${Object.keys(TEMPLATES).length} designs. Open one to read why it works, then edit it as your own.</p>${allSamples()}</section>
  <section class="cols">
    <div><h2>Why these designs pass resume software</h2>
      <p>Many companies store applications in an applicant tracking system (ATS). It pulls the text out of your file and searches it. Fancy layouts often come out jumbled.</p>
      <ul class="ticks"><li>One column, read from top to bottom</li><li>Real text in the PDF, never a picture</li><li>Headings every system knows: Education, Skills, Projects</li><li>No tables, icons or skill bars</li><li>A Word file for portals that ask for .docx</li></ul></div>
    <div><h2>Questions students ask</h2>${faq(HOME_FAQ)}</div>
  </section>
  <section><h2>Resume guides for freshers</h2>${guideLinks()}</section>
  <section><h2>Get ready for the interview</h2><p class="lead">Programming books by CodeKitab, written for Indian students.</p><div class="books">${books.slice(0, 6).map((b) => bookCard(b, 'home')).join('')}</div></section>
</div>
${foot(store)}
<dialog id="dlg" aria-labelledby="dlg-t"></dialog>
<div class="toast" id="toast" role="status"></div>
<script id="ck-config" type="application/json">${JSON.stringify({ books, v }).replace(/</g, '\\u003c')}</script>
<script type="module" src="/js/app.js?v=${v}"></script>
</body></html>`;
}

export function samplePage(p, { site, store, books, v }) {
  const url = `${site}/${p.slug}`;
  const d = SAMPLES[p.sample], l = layout(d);
  const work = [...d.projects.map((x) => [x.name, x.bullets]), ...d.experience.map((x) => [x.role, x.bullets])].filter(([, b]) => lines(b).length);
  const asked = questionsFor(d).groups.slice(0, 3).flatMap((g) => g.list.slice(0, 2));
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: p.title, url, description: p.desc, inLanguage: 'en-IN', dateModified: UPDATED, primaryImageOfPage: `${site}/samples/${p.sample}.svg`, publisher: org(site, store) },
    crumbs(site, p.h1, url),
    faqLd(p.faq)] };
  const use = `/?sample=${p.sample}`;
  return `${head({ title: titled(p.title), desc: p.desc, url, site, v, ld })}
<body>
${top(store, `<a class="btn btn-go" href="${use}">Edit<span class="big-only"> this sample</span></a>`)}
<main class="article">
  <div class="text">
    ${trail(p.label)}
    <h1>${esc(p.h1)}</h1>
    <p class="big">${esc(p.intro)}</p>
    <p><a class="btn btn-go" href="${use}">Edit this sample free</a></p>
    <h2>What to copy from this resume</h2>
    ${p.tips.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('')}
    <h2>Resume summary example</h2>
    <blockquote>${esc(d.summary)}</blockquote>
    <p>Change the facts to your own. See <a href="/resume-summary-for-freshers">more summary examples</a>.</p>
    <h2>Example points for projects and experience</h2>
    ${work.map(([n, b]) => `<h3>${esc(n)}</h3><ul>${lines(b).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
    <h2>Skills to include, if you have them</h2>
    <p>${esc(p.list)}.</p>
    <p>Use the same words as the job post, and list only what you can answer questions on.</p>
    ${asked.length ? `<h2>Interview questions to prepare</h2>
    <p>These are common questions on the skills in this resume. Try to answer before you open one.</p>
    ${faq(asked)}` : ''}
    <h2>Common questions</h2>
    ${faq(p.faq)}
  </div>
  <figure>${pageSvg(l, 0, `${p.label} resume sample`)}<figcaption>The person, college and companies in this sample are invented.</figcaption></figure>
</main>
<div class="more">
  ${books.length ? `<section><h2>Books for these skills</h2><div class="books">${books.map((b) => bookCard(b, p.sample)).join('')}</div></section>` : ''}
  <section><h2>Resume guides for freshers</h2>${guideLinks()}</section>
  <section id="samples"><h2>More resume samples</h2>${gallery([...PAGES.filter((x) => x.group === p.group && x !== p), ...PAGES.filter((x) => x.group !== p.group)].slice(0, 7))}</section>
</div>
${foot(store)}
<script type="module" src="/js/count.js?v=${v}"></script>
</body></html>`;
}

export function guidePage(g, { site, store, v }) {
  const url = `${site}/${g.slug}`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: g.h1, url, mainEntityOfPage: url, description: g.desc, image: site + '/og.png', inLanguage: 'en-IN', datePublished: UPDATED, dateModified: UPDATED, author: org(site, store), publisher: org(site, store) },
    crumbs(site, g.h1, url), faqLd(g.faq)] };
  const block = (b) => typeof b === 'string' ? `<p>${esc(b)}</p>`
    : Array.isArray(b) ? `<ul>${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
    : `<h3><a href="/${b.link.slug}">${esc(b.link.label)}</a></h3><p>${esc(b.text)}</p>`;
  return `${head({ title: titled(g.title), desc: g.desc, url, site, v, ld })}
<body>
${top(store, '<a class="btn btn-go" href="/">Start<span class="big-only"> my resume</span></a>')}
<main class="article guide">
  <div class="text">
    ${trail(g.label)}
    <h1>${esc(g.h1)}</h1>
    <p class="big">${esc(g.intro)}</p>
    <p><a class="btn btn-go" href="/">Make my resume free</a></p>
    ${g.sections.map(([h, bs]) => `<h2>${esc(h)}</h2>${bs.map(block).join('')}`).join('\n    ')}
    <h2>Common questions</h2>
    ${faq(g.faq)}
  </div>
</main>
<div class="more">
  <section id="samples"><h2>Resume samples to start from</h2>${gallery(g.samples.map((s) => PAGES.find((p) => p.sample === s)))}</section>
  <section><h2>More resume guides</h2>${guideLinks(g)}</section>
</div>
${foot(store)}
<script type="module" src="/js/count.js?v=${v}"></script>
</body></html>`;
}
