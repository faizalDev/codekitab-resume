// Saved resumes, all in this browser. Each resume has its own key, so two tabs editing two
// resumes never overwrite each other. ck-list holds the order, ck-cur the one last open.
import { blank, normalise, isEmpty } from '../shared/model.js';

const ls = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* storage blocked */ } },
};
export const MAX = 20;
export const keyOf = (id) => 'ck-r-' + id;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const memory = new Map(); // keeps working in this visit when the browser blocks storage

export const ids = () => { const l = ls.get('ck-list'); return Array.isArray(l) ? l.filter((x) => typeof x === 'string') : [...memory.keys()]; };
export function read(id) {
  const r = ls.get(keyOf(id)) || memory.get(id);
  return r && { id, name: typeof r.name === 'string' ? r.name.slice(0, 60) : '', jd: typeof r.jd === 'string' ? r.jd.slice(0, 20000) : '', data: normalise(r.data) };
}
export function write(r) {
  const v = { name: r.name, jd: r.jd, data: r.data };
  memory.set(r.id, v);
  return ls.set(keyOf(r.id), v);
}
export const titleOf = (r) => r.name || r.data.basics.headline.trim() || r.data.basics.name.trim() || 'Untitled resume';
export const setCurrent = (id) => ls.set('ck-cur', id);
export function create({ name = '', jd = '', data = blank() } = {}, at) {
  const r = { id: newId(), name, jd, data }, l = ids();
  write(r);
  l.splice(at ?? l.length, 0, r.id);
  ls.set('ck-list', l); setCurrent(r.id);
  return r;
}
export function remove(id) {
  const l = ids(), at = l.indexOf(id);
  ls.set('ck-list', l.filter((x) => x !== id)); ls.del(keyOf(id)); memory.delete(id);
  return at;
}
export function restore(r, at) {
  write(r);
  const l = ids().filter((x) => x !== r.id);
  l.splice(at, 0, r.id); ls.set('ck-list', l);
}
export function openLast() {
  const old = ls.get('ck-resume'); // the single resume saved by the first version
  if (old && !ids().length) {
    const data = normalise(old);
    let jd = ''; try { jd = localStorage.getItem('ck-resume-jd') || ''; } catch { /* none */ }
    if (!isEmpty(data)) { const r = create({ data, jd }); if (read(r.id)) { ls.del('ck-resume'); ls.del('ck-resume-jd'); } return r; }
  }
  const cur = ls.get('ck-cur'), l = ids();
  for (const id of [cur, ...l]) if (l.includes(id)) { const r = read(id); if (r) return r; }
  return create();
}
