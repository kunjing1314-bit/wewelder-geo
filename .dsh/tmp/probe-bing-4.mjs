import https from 'node:https';
import fs from 'node:fs';

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36' } }, (res) => {
      let d = '';
      res.setEncoding('utf8');
      res.on('data', (c) => (d += c));
      res.on('end', () => resolve(d));
    });
    req.on('error', reject);
  });
}
const html = await get('https://www.weiching-tech.com/');
fs.writeFileSync('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/homepage.html', html);
let i = 0;
for (const m of html.matchAll(/msvalidate/g)) {
  i++;
  const idx = m.index;
  console.log('\n=== occurrence', i, 'at', idx);
  console.log('CTX:', JSON.stringify(html.slice(Math.max(0, idx - 400), idx + 400)));
}
