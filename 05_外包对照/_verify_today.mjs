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
      else if (c === '\r') { /* skip */ }
      else field += c;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const jobs = [];
// A1: 21 页尺寸规则错配（只取“尺寸规则”，品牌错配 A2 暂停、不参与验收）
const csv = fs.readFileSync('02_主站止血/产品数据错配_修复对照表_20261201.csv', 'utf8');
for (const r of parseCsv(csv).slice(1).filter(r => r.length >= 7 && r[0].trim() === '尺寸规则')) {
  jobs.push({ group: 'A1', url: r[1].trim(), expected: r[5].trim(), expectedCount: 1 });
}
// A4: 13 页图错（来自 CSV）
const csv4 = fs.readFileSync('02_主站止血/图错H1_13页_20261201.csv', 'utf8');
for (const r of parseCsv(csv4).slice(1).filter(r => r.length >= 4)) {
  jobs.push({ group: 'A4', url: r[3].trim(), expected: r[0].trim(), expectedCount: 1 });
}
// B1: 7 个分类 H1
for (const [p, expected] of [
  ['Binzel-Style-2.html', 'Binzel Style Torch Hardware & Spares'],
  ['BND-Style-3.html', 'Bernard BND Style Torch Parts'],
  ['ESAB-PSF-Style-1.html', 'ESAB PSF Style Swan Necks & Torch Parts'],
  ['Fronius-Style-6.html', 'Fronius Style Torch Bodies & Swan Necks'],
  ['Kemppi-Style-1.html', 'Kemppi Style Torch Hardware & Spares'],
  ['Pana-Style-4.html', 'Panasonic Style MIG Torch Parts'],
  ['Tweco-Style-7.html', 'Tweco Style Torch Parts'],
]) jobs.push({ group: 'B1', url: 'https://www.weiching-tech.com/category/' + p, expected, expectedCount: 1 });
// C1 / C2 / C3
jobs.push({ group: 'C1', url: 'https://www.weiching-tech.com/news.html', expected: 'Welding & Cutting News & Product Updates', expectedCount: 1 });
jobs.push({ group: 'C2', url: 'https://www.weiching-tech.com/news/MIG-Welder-What-Is-That-Guide-by-Changzhou-Weicheng-Machinery.html', expectedCount: 1 });
jobs.push({ group: 'C3', url: 'https://www.weiching-tech.com/news/885888718345424915.html', descMin: 80, expectedCount: 1 });

const out = []; let next = 0;
async function one(job) {
  let t;
  try {
    t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(job.url), { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let s = 0; const p = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
    const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
    await new Promise(r => setTimeout(r, 5000));
    const r = await call('Runtime.evaluate', { expression: `JSON.stringify({title:document.title,url:location.href,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),desc:(document.querySelector('meta[name=description]')||{}).content||''})`, returnByValue: true, awaitPromise: true });
    const v = JSON.parse(r.result.value);
    const actual = (v.h1[0] || '').replace(/\s+/g, ' ').trim();
    const expected = (job.expected || '').replace(/\s+/g, ' ').trim();
    const reasons = [];
    if (job.titleMustNotMatch && job.titleMustNotMatch.test(v.title)) reasons.push('title 仍含草稿标记');
    if (expected && actual !== expected) reasons.push('H1 不符');
    if (job.expectedCount != null && v.h1.length !== job.expectedCount) reasons.push('H1 数量=' + v.h1.length);
    if (job.descMin != null && (v.desc || '').trim().length < job.descMin) reasons.push('description 长度=' + (v.desc || '').trim().length);
    out.push({ group: job.group, url: job.url, expected, title: v.title, h1: v.h1, descLen: (v.desc || '').trim().length, pass: reasons.length === 0, reasons });
    ws.close();
  } catch (e) {
    out.push({ group: job.group, url: job.url, expected: job.expected, status: 'ERR', error: String(e?.message || e), pass: false, reasons: ['抓取错误'] });
  } finally {
    if (t) { try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {} }
  }
}

await Promise.all(Array.from({ length: 4 }, async () => {
  while (true) {
    const i = next++; if (i >= jobs.length) break;
    await one(jobs[i]);
    console.error(`progress ${out.length}/${jobs.length}`);
  }
}));
out.sort((a, b) => (a.group + a.url).localeCompare(b.group + b.url));
fs.writeFileSync('02_主站止血/今日清单复验_20261201.json', JSON.stringify(out, null, 2), 'utf8');
const ok = out.filter(o => o.pass).length;
const summary = { total: jobs.length, pass: ok, fail: jobs.length - ok, errors: out.filter(o => o.status === 'ERR').length, byGroup: {} };
for (const o of out) { summary.byGroup[o.group] ??= { total: 0, pass: 0 }; summary.byGroup[o.group].total++; if (o.pass) summary.byGroup[o.group].pass++; }
console.log(JSON.stringify(summary, null, 2));
for (const o of out.filter(o => !o.pass).slice(0, 60)) console.log('FAIL', o.group, o.url, 'expected=', JSON.stringify(o.expected), 'h1=', JSON.stringify(o.h1), 'descLen=', o.descLen, 'reasons=', (o.reasons || []).join(';'));
