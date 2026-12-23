import fs from 'node:fs';
const xml = fs.readFileSync('C:/Users/Administrator/Desktop/SEO&GEO/02_主站止血/GSC/sitemap_20261201.xml', 'utf8');
const urls = [...xml.matchAll(/<loc>(https:\/\/www\.weiching-tech\.com\/news\/[^<]+)<\/loc>/g)].map(m => m[1]);

async function evalPage(url) {
  const t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let s = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  await new Promise(r => setTimeout(r, 6500));
  const r = await call('Runtime.evaluate', {
    expression: `(()=>{const c=document.querySelector('link[rel=canonical]');const h1=[...document.querySelectorAll('h1')].map(x=>x.innerText.trim());const txt=document.body.innerText;return JSON.stringify({title:document.title,canonical:c?c.href:null,h1,words:txt.split(/\\s+/).filter(Boolean).length,text:txt.slice(0,600)})})()`,
    returnByValue: true, awaitPromise: true
  });
  ws.close(); try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {}
  return JSON.parse(r.result.value);
}
const out = []; let idx = 0;
async function worker() { while (idx < urls.length) { const u = urls[idx++]; try { out.push({ url: u, ...(await evalPage(u)) }); } catch (e) { out.push({ url: u, error: String(e) }); } } }
await Promise.all(Array.from({ length: 4 }, worker));
fs.writeFileSync('C:/Users/Administrator/Desktop/SEO&GEO/02_主站止血/新闻页_当前8篇_内容对比_20261201.json', JSON.stringify(out, null, 2));
for (const o of out) console.log('\nURL', o.url, '\n title=', o.title, '\n canonical=', o.canonical, '\n h1=', JSON.stringify(o.h1), '\n words=', o.words, '\n text=', (o.text || '').replace(/\s+/g, ' ').slice(0, 180));
