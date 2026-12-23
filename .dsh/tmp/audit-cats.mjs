// Audit canonical/status/product-count for the 12 brand category families (read-only)
import fs from 'node:fs';
const rows = fs.readFileSync('02_主站止血/重复分类_精确URL_20261127.csv', 'utf8')
  .replace(/^\ufeff/, '').trim().split(/\r?\n/).slice(1)
  .map(l => l.split(',').map(s => s.replace(/^"|"$/g, '')));
const targets = new Set();
for (const r of rows) { targets.add(r[1]); targets.add(r[2]); }
const list = [...targets].sort();
console.log('targets=' + list.length);

async function audit(url) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 WEWELDER-audit' }, redirect: 'follow' });
    const html = await res.text();
    const can = (html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i) || [''])[0].match(/href=["']([^"']+)/i);
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1].replace(/\s+/g, ' ').trim();
    const prod = new Set([...html.matchAll(/href="(?:https:\/\/www\.weiching-tech\.com)?\/(?:product|products)\/([^"'?#]+)"/gi)].map(m => m[1]));
    const h1 = (html.match(/<h1[\s>]/gi) || []).length;
    return { url, status: res.status, finalUrl: res.url, canonical: can ? can[1] : '', title, h1, products: prod.size };
  } catch (e) { return { url, status: 'ERR', finalUrl: '', canonical: '', title: String(e.message), h1: 0, products: 0 }; }
}
const out = [];
for (let i = 0; i < list.length; i += 4) {
  const batch = list.slice(i, i + 4);
  out.push(...await Promise.all(batch.map(audit)));
}
const esc = s => `"${String(s).replace(/"/g, '""')}"`;
const csv = ['url,http,final_url,canonical,title,h1,distinct_product_links']
  .concat(out.map(o => [o.url, o.status, o.finalUrl, o.canonical, o.title, o.h1, o.products].map(esc).join(',')))
  .join('\r\n') + '\r\n';
fs.writeFileSync('02_主站止血/重复分类_现状审计_20261127.csv', '\ufeff' + csv, 'utf8');
for (const o of out) console.log(`${o.status} can=${o.canonical || '(none)'} prod=${o.products} h1=${o.h1} ${o.url}`);
