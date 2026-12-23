import fs from 'node:fs';

function parseCsv(text) {
  const rows = []; let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); field = ''; rows.push(row); row = []; }
    else if (c !== '\r') field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const csv = parseCsv(fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv', 'utf8'));
const rows = csv.slice(1).filter(r => r.length >= 7 && r[2] === '200');
const step = Math.max(1, Math.floor(rows.length / 120));
const sample = rows.filter((_, i) => i % step === 0).slice(0, 120).map(r => ({
  rawUrl: r[1].trim(),
  rawTitle: r[5].trim(),
  rawH1: r[6].trim()
}));

const out = []; let next = 0;
async function one(item) {
  let t;
  try {
    t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(item.rawUrl), { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let s = 0; const p = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
    const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
    await new Promise(r => setTimeout(r, 5000));
    const r = await call('Runtime.evaluate', { expression: `JSON.stringify({title:document.title,meta:(document.querySelector('meta[name="description"]')||{}).content||'',h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),canonical:(document.querySelector('link[rel="canonical"]')||{}).href||''})`, returnByValue: true });
    const v = JSON.parse(r.result.value);
    out.push({ ...item, status: 'ok', ...v });
    ws.close();
  } catch (e) { out.push({ ...item, status: 'ERR', error: String(e?.message || e) }); }
  finally { if (t) { try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {} } }
}
await Promise.all(Array.from({ length: 4 }, async () => {
  while (true) { const i = next++; if (i >= sample.length) break; await one(sample[i]); if (out.length % 20 === 0) console.error(`progress ${out.length}/${sample.length}`); }
}));
out.sort((a, b) => a.rawUrl.localeCompare(b.rawUrl));
fs.writeFileSync('02_主站止血/产品页渲染title抽样_120_20261201.json', JSON.stringify(out, null, 2), 'utf8');

const ok = out.filter(o => o.status === 'ok');
const norm = s => String(s || '').replace(/\s*[|｜]\s*WEWELDER.*$/i, '').replace(/\s*[-–—]\s*\d+\s*chars\s*$/i, '').replace(/\s*\|\s*SEO Title\s*$/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
const diff = ok.filter(o => norm(o.rawTitle) !== norm(o.title));
const rawContainsMarker = ok.filter(o => /60 chars|SEO Title/i.test(o.rawTitle));
const renderedContainsMarker = ok.filter(o => /60 chars|SEO Title/i.test(o.title));
const summary = {
  total: sample.length, ok: ok.length, err: out.filter(o => o.status === 'ERR').length,
  rawTitleEqRendered: ok.length - diff.length, rawRenderedDiff: diff.length,
  rawContainsDraftMarker: rawContainsMarker.length, renderedContainsDraftMarker: renderedContainsMarker.length
};
fs.writeFileSync('02_主站止血/产品页渲染title抽样_120_20261201_summary.json', JSON.stringify(summary, null, 2), 'utf8');
console.log(JSON.stringify(summary));
console.log(diff.slice(0, 20).map(o => [o.rawTitle, o.title].join('  =>  ')).join('\n'));
