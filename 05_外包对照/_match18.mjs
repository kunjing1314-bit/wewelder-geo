import fs from 'node:fs';

function parseCsv(text) {
  const rows = []; let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else {
      if (c === '"') q = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); field = ''; rows.push(row); row = []; }
      else if (c !== '\r') field += c;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const stop = new Set('for of the and with style welding torch torches parts part consumables mig mag tig etc mm set kit pcs piece pieces'.split(' '));
function toks(s) {
  return String(s || '').toLowerCase().replace(/\.html$/,'').split(/[^a-z0-9\u4e00-\u9fa5]+/).filter(x => x && !stop.has(x) && !/^\d{1,2}$/.test(x));
}
function jac(a, b) {
  const A = new Set(a), B = new Set(b); let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / Math.max(1, new Set([...A, ...B]).size);
}

// 18 条数字 ID -> 死 slug（来自 GSC_301后台粘贴版 第四节）
const md = fs.readFileSync('02_主站止血/GSC/GSC_301后台粘贴版_20261201.md', 'utf8');
const dead = [...md.matchAll(/\|\s*(\d{6,8})\s*\|\s*([A-Za-z0-9][^\s|]*?)\.html\s*\|/g)].map(m => ({ id: m[1], slug: m[2] }));
console.log('dead ids', dead.length, dead.map(d => d.id).join(','));

const rows = parseCsv(fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv', 'utf8')).slice(1).filter(r => r.length > 6);
const products = rows.map(r => ({ url: r[1], title: r[5], h1: r[6], slug: (r[1].match(/\/products\/(.+?)\.html/) || [])[1] || '' }));
const pt = products.map(p => ({ ...p, t: toks(p.slug + ' ' + p.title + ' ' + p.h1) }));
console.log('products', products.length);

const out = [];
for (const d of dead) {
  const dt = toks(d.slug);
  const scored = pt.map(p => {
    let sc = jac(dt, p.t);
    if (p.slug.toLowerCase() === d.slug.toLowerCase()) sc += 1;
    // 完整型号/规格包含加权
    const key = d.slug.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const ps = p.slug.toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (key.length > 8 && ps.includes(key)) sc += 0.8;
    return { url: p.url, title: p.title, h1: p.h1, score: Number(sc.toFixed(3)) };
  }).sort((a, b) => b.score - a.score).slice(0, 5);
  out.push({ id: d.id, deadSlug: d.slug, top: scored });
  console.log('\n', d.id, d.slug);
  for (const s of scored.slice(0, 3)) console.log('  ', s.score, s.url.replace('https://www.weiching-tech.com',''), '|', s.h1);
}
fs.writeFileSync('02_主站止血/GSC/GSC_18条数字ID替代页候选_20261201.json', JSON.stringify(out, null, 2), 'utf8');
