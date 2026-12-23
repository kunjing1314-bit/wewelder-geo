import fs from 'node:fs';

const PORT = 9222;
let queries = process.argv.slice(2);
if (queries.length === 1 && queries[0].endsWith('.json')) {
  queries = JSON.parse(fs.readFileSync(queries[0], 'utf8'));
}
if (!queries.length) { console.error('usage: node _serp_probe.mjs "query1" | queries.json'); process.exit(2); }

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = targets.find(t => t.type === 'page' && t.url.includes('google.com')) || targets.find(t => t.type === 'page');
if (!page) throw new Error('no page target');

const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
const evalJs = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };

const out = [];
for (const q of queries) {
  const url = `https://www.google.com/search?q=${encodeURIComponent(q)}&hl=en&num=20`;
  await send('Page.navigate', { url });
  await new Promise(r => setTimeout(r, 3500));
  const data = await evalJs(`(() => {
    const stats = document.querySelector('#result-stats')?.innerText || '';
    const items = [...document.querySelectorAll('#search a h3')].slice(0, 12).map(h => {
      const a = h.closest('a');
      let href = a?.href || '';
      try { const u = new URL(href); if (u.hostname.includes('google.')) href = u.searchParams.get('q') || u.searchParams.get('url') || href; } catch {}
      return { title: h.innerText.trim(), href };
    });
    const noResults = /did not match any documents|找不到和您查询|没有找到/.test(document.body.innerText);
    return { title: document.title, stats, noResults, items, url: location.href, body: document.body.innerText.slice(0, 500) };
  })()`);
  out.push({ query: q, ...data });
  console.log('\n### ' + q);
  console.log('stats:', data.stats, '| noResults:', data.noResults, '| url:', data.url);
  data.items.forEach((it, i) => console.log(`${i + 1}. ${it.title}\n   ${it.href}`));
}
fs.writeFileSync('02_主站止血/_serp_20261204.json', JSON.stringify(out, null, 2), 'utf8');
ws.close();
