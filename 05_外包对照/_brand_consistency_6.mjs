import fs from 'node:fs';

const pages = [
  ['Trafimet-Style-MIG-Torch-TMAX-3', 'Trafimet', ['Fronius', 'Kemppi', 'Oximig', 'MTG', 'MTW', 'SBME']],
  ['Trafimet-Style-MIG-Torch-TMAX', 'Trafimet', ['Fronius', 'Kemppi', 'Oximig', 'MTG', 'MTW', 'SBME']],
  ['Trafimet-Style-MIG-Torch-MAXI', 'Trafimet', ['Fronius', 'Kemppi', 'Oximig', 'MTG', 'MTW', 'SBME']],
  ['Trafimet-Style-MIG-Torch-PLUS', 'Trafimet', ['Fronius', 'Kemppi', 'Oximig', 'MTG', 'MTW', 'SBME']],
  ['Binzel-Style-MIG-Torch-A-2', 'Binzel', ['Kemppi', 'GX253G', 'GX255G', '253G', '255G']],
  ['Binzel-Style-MIG-Torch-AT-4', 'Binzel', ['Kemppi', 'GX253G', 'GX255G', '253G', '255G']],
];
const out = []; let next = 0;
async function one([slug, expected, wrongs]) {
  let t;
  const url = 'https://www.weiching-tech.com/products/' + slug + '.html';
  try {
    t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let s = 0; const p = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
    const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
    await new Promise(r => setTimeout(r, 6000));
    const r = await call('Runtime.evaluate', { expression: `JSON.stringify({title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),text:document.body.innerText.slice(0,20000)})`, returnByValue: true, awaitPromise: true });
    const v = JSON.parse(r.result.value);
    const text = v.text || '';
    const count = w => (text.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length;
    out.push({
      slug, url, title: v.title, h1: v.h1,
      expected, expectedCount: count(expected),
      wrongs: Object.fromEntries(wrongs.map(w => [w, count(w)])),
      excerpt: text.replace(/\s+/g, ' ').slice(0, 1200),
    });
    ws.close();
  } catch (e) { out.push({ slug, url, status: 'ERR', error: String(e?.message || e) }); }
  finally { if (t) { try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {} } }
}
await Promise.all(Array.from({ length: 3 }, async () => { while (true) { const i = next++; if (i >= pages.length) break; await one(pages[i]); } }));
fs.writeFileSync('02_主站止血/品牌错配6页_正文一致性_20261201.json', JSON.stringify(out, null, 2), 'utf8');
for (const o of out) console.log('\n', o.slug, '| H1:', JSON.stringify(o.h1), '\n expected', o.expected, o.expectedCount, 'wrongs', JSON.stringify(o.wrongs), '\n', (o.excerpt || o.error || '').slice(0, 300));
