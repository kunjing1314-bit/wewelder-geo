const UA_CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
const UA_BING = 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)';

async function probe(url, ua) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': ua, 'accept-language': 'en-US,en;q=0.9' } });
    const body = await r.text();
    return { status: r.status, ms: Date.now() - t0, bytes: Buffer.byteLength(body), title: (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1].trim().slice(0, 80) };
  } catch (e) {
    return { error: String(e && e.message || e) };
  }
}

const url403 = 'https://www.weiching-tech.com/news/what-is-a-mig-welder-a-complete-guide-from-changzhou-weicheng-machinery.html';
console.log('403URL chrome:', JSON.stringify(await probe(url403, UA_CHROME)));
console.log('403URL bingbot:', JSON.stringify(await probe(url403, UA_BING)));

const sm = await (await fetch('https://www.weiching-tech.com/sitemap.xml')).text();
const locs = [...sm.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1].trim());
const bucket = { news: 0, products: 0, category: 0, other: 0 };
for (const l of locs) {
  if (l.includes('/news/')) bucket.news++;
  else if (l.includes('/products/')) bucket.products++;
  else if (l.includes('/category/')) bucket.category++;
  else bucket.other++;
}
const bad404 = 'https://www.weiching-tech.com/category/CascadeItem5015c170bdb8.html';
console.log(JSON.stringify({ sitemapUrls: locs.length, bucket, has404Page: locs.includes(bad404), has403News: locs.includes(url403) }));

const step = Math.max(1, Math.floor(locs.length / 30));
const sample = [];
for (let i = 0; i < locs.length && sample.length < 30; i += step) sample.push(locs[i]);
const sizes = [];
for (const u of sample) {
  try {
    const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': UA_CHROME } });
    const b = await r.arrayBuffer();
    sizes.push({ u, status: r.status, kb: Math.round(b.byteLength / 1024) });
  } catch (e) { sizes.push({ u, error: String(e && e.message || e) }); }
}
sizes.sort((a, b) => (b.kb || 0) - (a.kb || 0));
console.log('TOP5 SIZE:', JSON.stringify(sizes.slice(0, 5)));
console.log('OVER 500KB:', JSON.stringify(sizes.filter(s => (s.kb || 0) > 500).slice(0, 10)));
console.log('STATUSES:', JSON.stringify(sizes.reduce((a, s) => { a[s.status || 'ERR'] = (a[s.status || 'ERR'] || 0) + 1; return a; }, {})));
