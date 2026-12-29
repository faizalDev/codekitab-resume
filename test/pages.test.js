// Starts the real server and checks every page in the sitemap the way a search engine sees it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

test('sitemap pages are complete, unique and linked', async () => {
  const site = 'http://localhost:3987';
  const srv = spawn(process.execPath, ['server.js'], { cwd: new URL('..', import.meta.url), env: { ...process.env, PORT: '3987', SITE_URL: site, STORE_URL: 'http://127.0.0.1:9', STATS_KEY: '' } });
  try {
    await new Promise((ok) => srv.stdout.on('data', (b) => /listening/.test(b) && ok()));
    const xml = await (await fetch(site + '/sitemap.xml')).text();
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]), pages = new Map(), links = new Set();
    assert.equal(urls.length, 27);
    for (const u of urls) {
      const r = await fetch(u, { redirect: 'manual' }), h = await r.text();
      const one = (re) => { const m = [...h.matchAll(re)]; assert.equal(m.length, 1, `${u} ${re}`); return m[0][1]; };
      assert.equal(r.status, 200, u);
      assert.equal(one(/<link rel="canonical" href="(.*?)"/g), u);
      const title = one(/<title>(.*?)<\/title>/g), desc = one(/name="description" content="(.*?)"/g);
      one(/<h1>(.*?)<\/h1>/g);
      assert.ok(title.length <= 62, `${title.length} ${title}`); assert.ok(desc.length >= 110 && desc.length <= 165, `${u} ${desc.length}`);
      JSON.parse(one(/ld\+json">(.*?)<\/script>/g));
      assert.ok(!/undefined|\[object|NaN/.test(h.replace(/<script.*?<\/script>/gs, '')), u);
      pages.set(u, [title, desc]);
      for (const m of h.matchAll(/href="(\/[a-z0-9-]*)["?#]/g)) links.add(site + m[1]);
      for (const m of h.matchAll(/(?:src|href)="(\/[^"?#]+\.\w+)/g)) assert.equal((await fetch(site + m[1])).status, 200, m[1]);
    }
    for (const i of [0, 1]) assert.equal(new Set([...pages.values()].map((x) => x[i])).size, urls.length);
    for (const u of urls) assert.ok(links.has(u), 'not linked: ' + u);
    for (const u of links) assert.ok(pages.has(u), 'link outside the sitemap: ' + u);
    for (const m of xml.matchAll(/<image:loc>(.*?)</g)) assert.equal((await fetch(m[1])).status, 200);
    const red = await fetch(site + '/bca-fresher-resume/', { redirect: 'manual' });
    assert.deepEqual([red.status, red.headers.get('location')], [301, '/bca-fresher-resume']);
    assert.equal((await fetch(site + '/nope')).status, 404);
  } finally { srv.kill(); }
});
