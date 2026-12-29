// Anonymous usage counts: only a fixed event name is sent, never anything typed into a resume,
// and no cookie or visitor id. The server accepts names from a fixed list.
export function count(...names) {
  try { navigator.sendBeacon('/api/count', names.join(',')); } catch { /* counting must never get in the way */ }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const book = /\/products\/([a-z0-9-]+)/.exec(a.pathname);
  if (book && a.host !== location.host) count('book:' + book[1]);
  else if (a.host === 'run.codekitab.com') count('compiler');
  else if (a.host === 'wa.me') count('friend');
});
