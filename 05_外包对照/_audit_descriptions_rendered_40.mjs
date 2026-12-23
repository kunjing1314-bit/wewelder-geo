import fs from 'node:fs';
const base = 'C:/Users/Administrator/Desktop/SEO&GEO';
const raw = fs.readFileSync(base + '/02_主站止血/产品页全量一致性_20261201.csv', 'utf8');
const urls = [...new Set([...raw.matchAll(/https:\/\/www\.weiching-tech\.com\/products\/[^",\r\n]+\.html/g)].map(m => m[0]))];
const step = Math.max(1, Math.floor(urls.length / 40));
const sample = urls.filter((_, i) => i % step === 0).slice(0, 40);
async function evalPage(url, wait = 7000) {
  const t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let s = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  await new Promise(r => setTimeout(r, wait));
  const r = await call('Runtime.evaluate', {
    expression: `(()=>{const el=document.querySelector('.intro-box')||document.querySelector('.product-rich-text');const t=el?el.innerText:document.body.innerText;return JSON.stringify({title:document.title,intro:t.slice(0,2500)})})()`,
    returnByValue: true, awaitPromise: true
  });
  ws.close(); try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {}
  return JSON.parse(r.result.value);
}
const results = []; let idx = 0;
async function worker() { while (idx < sample.length) { const u = sample[idx++]; try { const v = await evalPage(u); results.push({ url: u, ...v }); } catch (e) { results.push({ url: u, error: String(e) }); } } }
await Promise.all(Array.from({ length: 6 }, worker));
function clean(t) {
  return (t || '').replace(/^Product Title:[\s\S]*?Short Description:\s*/i, '')
    .replace(/Product Title:.*?\n/gi, '').replace(/\s+/g, ' ').trim();
}
const ok = results.filter(r => !r.error && r.intro);
for (const r of ok) {
  const t = clean(r.intro);
  r.words = t.split(/\s+/).filter(Boolean).length;
  r.chars = t.length;
  r.text = t;
}
// sentence-level duplicate frequency
const freq = new Map();
for (const r of ok) for (const s of (r.text || '').split(/(?<=[.!?])\s+/)) {
  const k = s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  if (k.length >= 50) freq.set(k, (freq.get(k) || 0) + 1);
}
const dup = [...freq.entries()].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]);
const summary = {
  sample: sample.length, ok: ok.length,
  words: { min: Math.min(...ok.map(r => r.words)), median: [...ok.map(r => r.words)].sort((a, b) => a - b)[Math.floor(ok.length / 2)], max: Math.max(...ok.map(r => r.words)) },
  short40: ok.filter(r => r.words < 40).length,
  short80: ok.filter(r => r.words < 80).length,
  duplicateSentences: dup.slice(0, 20).map(([text, n]) => ({ n, text: text.slice(0, 160) })),
  pages: results
};
fs.writeFileSync(base + '/02_主站止血/产品描述渲染抽样_40_20261201.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pages: undefined, duplicateSentences: summary.duplicateSentences.slice(0, 8) }, null, 2));
