import fs from 'node:fs';

const list = fs.readFileSync('scripts.txt','utf8').split(/\r?\n/).filter(Boolean)
  .filter(u => u.includes('waimao-cdn.office.163.com') && u.endsWith('.js') === false || u.includes('waimao-cdn.office.163.com'));
const urls = [...new Set(list)];
const dir = 'C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/scripts';
fs.mkdirSync(dir, { recursive: true });

const terms = ['msvalidate', 'metaContents', '站点验证', 'google-site-verification', 'thirdPartyCodeHead'];
const hits = [];

for (const u of urls) {
  const name = u.split('/').pop().split('?')[0];
  const p = `${dir}/${name}`;
  let text;
  try {
    if (!fs.existsSync(p)) {
      const r = await fetch(u);
      text = await r.text();
      fs.writeFileSync(p, text);
    } else text = fs.readFileSync(p, 'utf8');
  } catch (e) { console.log('ERR', name, e.message); continue; }
  for (const t of terms) {
    let i = -1;
    while ((i = text.indexOf(t, i + 1)) !== -1) {
      hits.push({ file: name, term: t, ctx: text.slice(Math.max(0, i - 160), i + 160).replace(/\s+/g,' ') });
      if (hits.length > 40) break;
    }
  }
}
fs.writeFileSync('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/hits.json', JSON.stringify(hits, null, 1));
console.log('files:', urls.length, 'hits:', hits.length);
for (const h of hits.slice(0, 25)) console.log(`\n[${h.file}] <<${h.term}>> ${h.ctx}`);
