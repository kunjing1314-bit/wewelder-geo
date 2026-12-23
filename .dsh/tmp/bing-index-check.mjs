const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';

async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' } });
  const t = await r.text();
  return { status: r.status, len: t.length, t };
}

// 1) robots-declared sitemap
const sm = await get('https://www.weiching-tech.com/sitemap_e0d379b35abc47aa9f7f9b938eb932ec.xml');
const locs = (sm.t.match(/<loc>/g) || []).length;
console.log('robots sitemap:', sm.status, 'urls:', locs, 'bytes:', sm.len);

const main = await get('https://www.weiching-tech.com/sitemap.xml');
console.log('main sitemap:', main.status, 'urls:', (main.t.match(/<loc>/g) || []).length);

// 2) bing site: query
const b = await get('https://www.bing.com/search?q=site%3Aweiching-tech.com&count=50&setlang=zh-CN');
const hasResults = /weiching-tech\.com/.test(b.t);
const noResults = /没有与此相关的结果|There are no results/.test(b.t);
console.log('bing site: status', b.status, 'bytes', b.len, 'mentions domain:', hasResults, 'noResults:', noResults);
const snippets = [...b.t.matchAll(/<h2[^>]*>[\s\S]{0,200}?<\/h2>/g)].slice(0, 5).map(m => m[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
console.log('bing titles:', JSON.stringify(snippets));
const count = b.t.match(/([\d,]+)\s*(?:条结果|results)/);
console.log('bing count text:', count && count[0]);
