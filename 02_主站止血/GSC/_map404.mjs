import fs from 'node:fs';
const base = 'C:/Users/Administrator/Desktop/SEO&GEO/02_主站止血/GSC';
const rows = JSON.parse(fs.readFileSync(`${base}/GSC未收录_404_65条.json`, 'utf8').replace(/^\uFEFF/, '')).rows.map(r => {
  const flat = r.replace(/\r?\n/g, ' ');
  const m = flat.match(/(20\d{2}年\d{1,2}月\d{1,2}日)/);
  return { url: flat.replace(/20\d{2}年.*$/, '').replace(/[\uE000-\uF8FF]/g, '').trim(), crawled: m ? m[1] : '' };
}).filter(x => x.url);
const xml = await (await fetch('https://www.weiching-tech.com/sitemap.xml')).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
const stop = new Set('for and with the of to in on etc compatible style welding torch torches mig mag tig plasma air cooled water hose clamp cable wire liner nozzle tip tips contact holder body gas lens collet ceramic cup size mm m8 m6 1 2 3 4 5 6 8 10 12 16 20 24 25 32 36 40 45 50 80 100 140 160 200 240 250 300 350 400 450 500 600 800 900 1000'.split(/\s+/));
const tok = s => new Set(String(s).toLowerCase().replace(/\.html$/i, '').split(/[^a-z0-9\u00c0-\u024f]+/).filter(Boolean).filter(t => !stop.has(t) && !/^\d+$/.test(t)));
const targetSet = tok('placeholder');
const score = (a, b) => {
  const A = tok(a), B = tok(b);
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / Math.max(1, Math.min(A.size, B.size));
};
const dead = rows.filter(r => /\/products\/[^/]+\.html$/.test(r.url));
const out = [];
for (const r of dead) {
  const slug = r.url.split('/').pop();
  const cands = urls
    .filter(u => /\/products\/[^/]+\.html$/.test(u))
    .map(u => ({ u, s: score(slug, u.split('/').pop()) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .filter(x => x.s >= 0.34);
  out.push({ url: r.url, slug, candidates: cands.map(c => ({ url: c.u, score: +c.s.toFixed(2) })) });
}
fs.writeFileSync(`${base}/_map404_candidates.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ sitemap: urls.length, dead: dead.length, withCand: out.filter(x => x.candidates.length).length, out }, null, 2));
