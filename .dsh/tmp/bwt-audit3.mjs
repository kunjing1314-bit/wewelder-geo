const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
const sm = await (await fetch('https://www.weiching-tech.com/sitemap.xml')).text();
const locs = [...sm.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1].trim());
const pick = (kw, n) => locs.filter(u => u.includes(kw)).slice(0, n);
const groups = {
  products: pick('/products/', 8),
  category: pick('/category/', 6),
  news: pick('/news/', 6),
  other: locs.filter(u => !/\/products\/|\/category\/|\/news\//.test(u)).slice(0, 4),
};

function analyze(html) {
  const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleM ? titleM[1].replace(/\s+/g, ' ').trim() : '';
  const descM = html.match(/<meta[^>]+name=["']description["'][^>]*>/i);
  const h1s = [...html.matchAll(/<h1[\s>]/gi)].length;
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  const noAlt = imgs.filter(t => !/\balt\s*=/i.test(t)).length;
  const emptyAlt = imgs.filter(t => /\balt\s*=\s*(""|'')/i.test(t)).length;
  const canon = (html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i) || [''])[0];
  return { titleLen: title.length, desc: !!descM, h1s, imgs: imgs.length, noAlt, emptyAlt, canonical: !!canon };
}

for (const [g, urls] of Object.entries(groups)) {
  const out = [];
  for (let i = 0; i < urls.length; i += 4) {
    const chunk = urls.slice(i, i + 4);
    const rs = await Promise.all(chunk.map(async u => {
      try {
        const r = await fetch(u, { headers: { 'user-agent': UA } });
        const h = await r.text();
        return { u, status: r.status, kb: Math.round(Buffer.byteLength(h) / 1024), ...analyze(h) };
      } catch (e) { return { u, error: String(e && e.message || e) }; }
    }));
    out.push(...rs);
  }
  console.log('== ' + g);
  for (const o of out) console.log(JSON.stringify(o));
}

const catAll = await (await fetch('https://www.weiching-tech.com/category/all.html', { headers: { 'user-agent': UA } })).text();
const badPath = 'CascadeItem5015c170bdb8';
const foundLinks = [...catAll.matchAll(/href=["']([^"']*CascadeItem5015c170bdb8[^"']*)["']/gi)].map(m => m[1]);
console.log(JSON.stringify({ badPathLinksInCategoryAll: foundLinks.slice(0, 10) }));
