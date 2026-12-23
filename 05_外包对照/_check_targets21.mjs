import fs from 'node:fs';

const md = fs.readFileSync('02_主站止血/GSC/GSC_301后台粘贴版_20261201.md', 'utf8');
const rows = [];
for (const line of md.split(/\r?\n/)) {
  const m = line.match(/^\|\s*\d+\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|/);
  if (m) rows.push({ oldUrl: m[1].trim(), target: m[2].trim() });
}
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const base = 'https://www.weiching-tech.com';
const out = [];
for (const r of rows) {
  const oldAbs = r.oldUrl.startsWith('http') ? r.oldUrl : base + r.oldUrl;
  const targetAbs = r.target.startsWith('http') ? r.target : base + r.target;
  const rec = { ...r, oldAbs, targetAbs };
  try {
    const oldRes = await fetch(oldAbs, { redirect: 'manual', headers: { 'user-agent': ua, 'accept-language': 'en-US,en;q=0.9' } });
    rec.oldStatus = oldRes.status;
    rec.oldLocation = oldRes.headers.get('location') || '';
    await oldRes.text();
  } catch (e) { rec.oldStatus = 'ERR'; rec.oldError = String(e?.message || e); }
  try {
    const res = await fetch(targetAbs, { redirect: 'follow', headers: { 'user-agent': ua, 'accept-language': 'en-US,en;q=0.9' } });
    const body = await res.text();
    rec.status = res.status;
    rec.finalUrl = res.url;
    rec.title = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || '';
  } catch (e) { rec.status = 'ERR'; rec.targetError = String(e?.message || e); }
  out.push(rec);
}
fs.writeFileSync('02_主站止血/GSC/GSC_301目标页复验_20261201.json', JSON.stringify(out, null, 2), 'utf8');
for (const o of out) console.log('old', o.oldStatus, o.oldUrl, '=> target', o.status, o.target);
console.log(JSON.stringify({ total: out.length, old301: out.filter(o => o.oldStatus === 301).length, targets200: out.filter(o => o.status === 200).length, bad: out.filter(o => o.status !== 200).length }));
