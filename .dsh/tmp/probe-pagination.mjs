// Probe pagination on a category page + retry the 403 URL (read-only)
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' };

for (let i = 1; i <= 3; i++) {
  const r = await fetch('https://www.weiching-tech.com/category/Tweco-Style-3.html', { headers: UA });
  const t = await r.text();
  console.log(`try${i} status=${r.status} len=${t.length} title=${(t.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1].slice(0, 60)}`);
  if (r.status !== 200) console.log('  body: ' + t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 200));
  await new Promise(s => setTimeout(s, 1500));
}

const res = await fetch('https://www.weiching-tech.com/category/ESAB-Style.html', { headers: UA });
const html = await res.text();
console.log('\n--- pagination / total signals ---');
const pats = [/page=(\d+)/g, /pagination/gi, /下一页|Next/gi, /共\s*(\d+)\s*(?:个|条|件|款)/g, /total[^<]{0,40}/gi, /\((?:2[5-9]|[3-9]\d|\d{3,})\)/g];
for (const p of pats) {
  const m = [...html.matchAll(p)];
  if (m.length) console.log(`${p}: ${m.length} hits -> ${[...new Set(m.slice(0, 6).map(x => x[0]))].join(' | ')}`);
}
console.log('\n--- product-link sample (first 6 hrefs) ---');
const hrefs = [...html.matchAll(/href="([^"]*\/(?:product|products)\/[^"]*)"/gi)].map(m => m[1]);
console.log([...new Set(hrefs)].slice(0, 6).join('\n'));
console.log('distinct=' + new Set(hrefs).size);
