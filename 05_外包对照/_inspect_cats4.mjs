import fs from 'fs';

const base = 'https://www.weiching-tech.com';
const urls = [
  '/category/Binzel-Style-2.html',
  '/category/ESAB-PSF-Style-1.html',
  '/category/Fronius-Style-6.html',
  '/category/Kemppi-Style-1.html',
];
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const out = {};
for (const path of urls) {
  const r = await fetch(base + path, { headers: { 'user-agent': ua, 'accept-language': 'en-US,en;q=0.9' } });
  const html = await r.text();
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const desc = (html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i) || [])[1] || '';
  const prods = [...new Set([...html.matchAll(/\/products\/([A-Za-z0-9][A-Za-z0-9\-_.%]*?)\.html/g)].map(m => decodeURIComponent(m[1])))];
  out[path] = { status: r.status, title: title.trim(), desc: desc.trim(), productCount: prods.length, sample: prods.slice(0, 12) };
  console.log(path, r.status, 'products', prods.length, '\n  title:', title.trim(), '\n  sample:', prods.slice(0, 6).join(' | '));
}
fs.writeFileSync('02_主站止血/_inspect_4cats_20261201.json', JSON.stringify(out, null, 2), 'utf8');
