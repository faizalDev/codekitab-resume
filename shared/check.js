// The resume checklist. Plain rules a student can act on; deliberately not a made-up "ATS score".
import { lines, plainText, isEmpty } from './model.js';
import { isTech } from './skills.js';

export const VERBS = ['Built', 'Developed', 'Designed', 'Created', 'Automated', 'Improved', 'Reduced', 'Implemented', 'Analysed', 'Tested', 'Led', 'Deployed', 'Integrated', 'Optimised', 'Organised'];
const ACTION = new Set(('achieved added administered analysed analyzed applied architected arranged assembled assisted automated awarded boosted built calculated captured cleaned coached coded collaborated collected completed conducted configured connected consolidated contributed converted coordinated created cut debugged decreased delivered demonstrated deployed designed detected developed devised diagnosed directed documented drafted drove earned eliminated enabled engineered enhanced established evaluated examined executed expanded explored extracted facilitated fixed formulated founded gathered generated guided handled headed hosted identified implemented improved increased initiated installed integrated introduced investigated launched learned led maintained managed mapped measured mentored merged migrated minimised minimized modelled modeled modernised monitored negotiated optimised optimized organised organized oversaw parsed participated performed planned prepared presented processed produced programmed proposed prototyped published raised ranked recommended recorded redesigned reduced refactored released removed replaced reported represented researched resolved restructured reviewed revised scaled scheduled scraped secured selected served set shipped simplified solved sped standardised streamlined strengthened structured supervised supported taught tested tracked trained transformed translated troubleshot tuned updated upgraded used utilised validated verified visualised visualized volunteered won wrote').split(' '));
const isAction = (w) => ACTION.has(w) || /[a-z]{2}ed$/.test(w);
const WEAK = /^(responsible for|worked on|helped|involved in|duties|part of|tasked with|assisted in|did |made |i )/i;
const PERSONAL = /\b(date of birth|d\.?o\.?b\b|father'?s? name|mother'?s? name|marital status|religion|caste|nationality|gender|passport no|aadhaar|aadhar|pan (no|number|card))\b/i;

export function checkResume(d, l) {
  if (isEmpty(d)) return [];
  const out = [];
  const add = (ok, good, bad, sec, must = false) => out.push({ ok: !!ok, text: ok ? good : bad, sec, must: !ok && must });
  const b = d.basics, tech = isTech(d) || !d.skills.some((s) => s.items.trim());
  const text = plainText(d);

  add(b.name.trim(), 'Your name is at the top', 'Add your full name', 'basics', true);
  add(/^\S+@\S+\.[a-z]{2,}$/i.test(b.email.trim()), 'Email looks right', b.email.trim() ? 'Check your email address: it does not look complete' : 'Add your email address', 'basics', true);
  const ph = b.phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  add(/^[6-9]\d{9}$/.test(ph) || (b.phone.trim().startsWith('+') && !/^\+\s*91/.test(b.phone.trim()) && ph.length >= 8), 'Phone number looks right', b.phone.trim() ? 'Check your phone number: Indian mobiles have 10 digits' : 'Add your phone number', 'basics', true);
  if (/\bexample\.com\b|\b[a-z]+-demo\b|\byourname\b/i.test(text)) add(false, '', 'Replace the sample details with your own before you apply', 'basics', true);
  add(b.linkedin.trim(), 'LinkedIn link added', 'Add your LinkedIn profile link', 'basics');
  if (tech) add(b.github.trim() || b.website.trim(), 'Recruiters can see your code or portfolio', 'Add a GitHub or portfolio link so recruiters can see your work', 'basics');

  const sw = d.summary.trim().split(/\s+/).filter(Boolean).length;
  add(sw >= 20 && sw <= 70, 'Summary is a good length', !sw ? 'Write a 2 to 3 line summary: who you are, your main skills, the job you want' : sw < 20 ? `Summary is short (${sw} words). Aim for 20 to 70` : `Summary is long (${sw} words). Cut it to 70 or fewer`, 'summary');

  const edu = d.education.filter((e) => e.degree.trim() || e.school.trim());
  add(edu.length, 'Education added', 'Add your degree or course', 'education', true);
  if (edu.length) {
    add(edu.every((e) => e.to), 'Every course has a year', 'Add the passing year for each course', 'education');
    add(edu.some((e) => e.score.trim()), 'Marks or CGPA shown', 'Add your CGPA or percentage. Many campus drives have a cut-off', 'education');
  }
  const skills = d.skills.flatMap((s) => s.items.split(',')).map((s) => s.trim()).filter(Boolean);
  add(skills.length >= 6, `${skills.length} skills listed`, `Only ${skills.length} skill${skills.length === 1 ? '' : 's'} listed. Add at least 6, separated by commas`, 'skills');

  const pro = d.projects.filter((p) => p.name.trim() || p.bullets.trim());
  if (tech || !d.experience.length) add(pro.length >= 2 || (pro.length && d.experience.length), `${pro.length} project${pro.length === 1 ? '' : 's'} added`, pro.length ? 'Add one more project. Freshers are judged mostly on projects' : 'Add 2 or 3 projects. Freshers are judged mostly on projects', 'projects', !pro.length);
  if (pro.length && tech) {
    add(pro.every((p) => p.tech.trim()), 'Every project names its technologies', 'Add the technologies used in each project. These are the words ATS software looks for', 'projects');
    add(pro.some((p) => p.link.trim()), 'At least one project has a link', 'Add a GitHub or live link to a project', 'projects');
  }
  const sets = [...pro.map((p) => ['projects', p.bullets]), ...d.experience.map((e) => ['experience', e.bullets])];
  const bl = sets.flatMap(([sec, t]) => lines(t).map((line) => ({ sec, line })));
  if (sets.length) {
    const thin = sets.find(([, t]) => lines(t).length < 2);
    add(!thin, 'Projects and jobs are explained with points', 'Write at least 2 points under each project and job', thin?.[0] || 'projects');
  }
  if (bl.length) {
    const q = (s) => `“${s.length > 42 ? s.slice(0, 42).trim() + '…' : s}”`;
    const weak = bl.find((x) => WEAK.test(x.line) || !isAction(x.line.split(/[\s,]/)[0].toLowerCase()));
    add(!weak, 'Points start with a strong action word', weak && `Start with an action word such as Built, Designed or Tested: ${q(weak.line)}`, weak?.sec || 'projects');
    const nums = bl.filter((x) => /\d/.test(x.line)).length;
    add(nums >= Math.min(2, bl.length), 'Points include numbers', 'Add real numbers to at least 2 points: users, records, marks, time saved', bl[0].sec);
    const long = bl.find((x) => x.line.length > 230);
    add(!long, 'Points are short enough to scan', long && `Shorten this point to two lines: ${q(long.line)}`, long?.sec || 'projects');
    const me = bl.find((x) => /\b(I|my|me)\b/.test(x.line));
    add(!me, 'No “I” or “my” in your points', me && `Remove “I” and “my”: ${q(me.line)}`, me?.sec || 'projects');
  }
  if (PERSONAL.test(text)) add(false, '', 'Remove personal details such as date of birth, father’s name or marital status. Companies do not need them to shortlist you', 'basics');
  add(l.pages.length === 1, 'Fits on one page', `Your resume is ${l.pages.length} pages. Freshers should keep it to one: cut older or weaker points`, 'design');
  if (l.dropped.size) add(false, '', `These characters cannot be printed and were left out: ${[...l.dropped].slice(0, 8).join(' ')}. Write in English and avoid emoji`, 'basics', true);
  return out;
}
