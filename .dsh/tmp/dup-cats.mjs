// Build exact duplicate-category URL map from live sitemap (read-only)
const SM = 'https://www.weiching-tech.com/sitemap.xml';
const res = await fetch(SM, { headers: { 'user-agent': 'Mozilla/5.0 WEWELDER-audit' } });
if (!res.ok) { console.error('sitemap HTTP', res.status); process.exit(1); }
const xml = await res.text();
const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1]);
console.log(`sitemap=${SM} locs=${locs.length}`);

const cats = locs.filter(u => u.includes('/category/'));
const groups = new Map();
const others = [];
for (const u of cats) {
  const path = new URL(u).pathname;                       // /category/Tweco-Style-1.html
  const m = path.match(/^\/category\/(.+?)(?:-(\d+))?\.html$/);
  if (!m) { others.push(u); continue; }
  const base = m[1] + '.html';                            // Tweco-Style.html
  const n = m[2] ? Number(m[2]) : 0;
  if (!groups.has(base)) groups.set(base, []);
  groups.get(base).push({ url: u, n });
}

const rows = [];
for (const [base, arr] of [...groups.entries()].sort()) {
  arr.sort((a, b) => a.n - b.n);
  const main = arr.find(x => x.n === 0);
  const dups = arr.filter(x => x.n > 0);
  if (!main || dups.length === 0) continue;
  for (const d of dups) rows.push({ group: base, keep: main.url, merge: d.url, n: d.n });
}
console.log(`category_urls=${cats.length} groups_with_dups=${new Set(rows.map(r => r.group)).size} dup_rows=${rows.length} unmatched_category_urls=${others.length}`);
const fs = await import('node:fs');
const esc = s => `"${String(s).replace(/"/g, '""')}"`;
const csv = ['组(主分类 slug),保留(canonical/301 目标),收编(冗余页),后缀序号']
  .concat(rows.map(r => [r.group, r.keep, r.merge, r.n].map(esc).join(',')))
  .join('\r\n') + '\r\n';
fs.writeFileSync('02_主站止血/重复分类_精确URL_20261127.csv', '\ufeff' + csv, 'utf8');
console.log('csv_rows=' + rows.length);
for (const r of rows) console.log(`${r.merge}  ->  ${r.keep}`);
