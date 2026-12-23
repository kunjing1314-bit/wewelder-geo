import fs from 'node:fs';
const urls = [
  'https://www.weiching-tech.com/news/What-Is-a-MIG-Welder-A-Complete-Guide-from-Changzhou-Weicheng-Machinery.html',
  'https://www.weiching-tech.com/news/TIG-Welding-What-Is-It-Changzhou-Weicheng-Machinery-Guide.html',
  'https://www.weiching-tech.com/news/TIG-Welding-What-Is-It-BenefitsGuide-Changzhou-Weicheng-Machinery.html',
  'https://www.weiching-tech.com/news/TIG-Welding-What-Is-It-Changzhou-Weicheng-Machinery.html',
  'https://www.weiching-tech.com/news/MIG-Welder-What-Is-That-Changzhou-Weicheng-Machinery-Guide.html',
  'https://www.weiching-tech.com/news/885888427671769168.html',
  'https://www.weiching-tech.com/news/MIG-Welder-What-Is-That-A-Guide-by-Changzhou-Weicheng-Machinery.html',
  'https://www.weiching-tech.com/news/Welding-Test-EquipmentFixtures-Changzhou-Weicheng-Machinery.html'
];
async function evalPage(url) {
  const t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let s = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  await new Promise(r => setTimeout(r, 6500));
  const r = await call('Runtime.evaluate', {
    expression: `(()=>{const c=document.querySelector('link[rel=canonical]');const h1=[...document.querySelectorAll('h1')].map(x=>x.innerText.trim());const txt=document.body.innerText;return JSON.stringify({title:document.title,canonical:c?c.href:null,h1,words:txt.split(/\\s+/).filter(Boolean).length,text:txt.slice(0,900)})})()`,
    returnByValue: true, awaitPromise: true
  });
  ws.close(); try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {}
  return JSON.parse(r.result.value);
}
const out = []; let idx = 0;
async function worker() { while (idx < urls.length) { const u = urls[idx++]; try { out.push({ url: u, ...(await evalPage(u)) }); } catch (e) { out.push({ url: u, error: String(e) }); } } }
await Promise.all(Array.from({ length: 4 }, worker));
fs.writeFileSync('C:/Users/Administrator/Desktop/SEO&GEO/02_主站止血/新闻页_8篇_内容对比_20261201.json', JSON.stringify(out, null, 2));
for (const o of out) console.log('\nURL', o.url, '\n title=', o.title, '\n canonical=', o.canonical, '\n h1=', JSON.stringify(o.h1), '\n words=', o.words, '\n text=', (o.text || '').replace(/\s+/g, ' ').slice(0, 220));
