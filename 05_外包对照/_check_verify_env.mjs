// Check that geo.wewelder.com can host GSC/BWT verification artifacts.
import dns from 'node:dns/promises';

const base = 'https://geo.wewelder.com';
const checks = ['/robots.txt', '/sitemap.xml', '/BingSiteAuth.xml'];
const out = [];
for (const p of checks) {
  const res = await fetch(base + p, { redirect: 'follow' });
  out.push({ path: p, status: res.status, contentType: res.headers.get('content-type'), final: res.url });
}
let txt = [];
for (const name of ['geo.wewelder.com', 'wewelder.com']) {
  try {
    const records = await dns.resolveTxt(name);
    txt.push({ name, records });
  } catch (e) {
    txt.push({ name, error: String(e.code || e.message) });
  }
}
console.log(JSON.stringify({ checks: out, txt }, null, 2));
