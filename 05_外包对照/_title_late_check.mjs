import fs from 'node:fs';
const urls = [
  'https://www.weiching-tech.com/news/Welding-Test-EquipmentFixtures-Changzhou-Weicheng-Machinery.html',
  'https://www.weiching-tech.com/news/welding-test-equipmentsolutions-changzhou-weicheng-machinery.html',
  'https://www.weiching-tech.com/news/888725841054355474.html',
  'https://www.weiching-tech.com/news/885888718345424915.html'
];
async function evalPage(url) {
  const t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let s = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const out = [];
  for (const wait of [4000, 8000, 12000]) {
    await new Promise(r => setTimeout(r, wait - (out.length ? out[out.length-1].wait : 0)));
    const r = await call('Runtime.evaluate', {
      expression: `(()=>{const m=document.querySelector('meta[name=description]');return JSON.stringify({title:document.title,desc:m?m.content:null,h1:document.querySelector('h1')?.innerText||null,ready:document.readyState})})()`,
      returnByValue: true
    });
    out.push({ wait, ...JSON.parse(r.result.value) });
  }
  ws.close(); try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {}
  return out;
}
const all = [];
for (const u of urls) { try { all.push({ url: u, samples: await evalPage(u) }); } catch (e) { all.push({ url: u, error: String(e) }); } }
fs.writeFileSync('C:/Users/Administrator/Desktop/SEO&GEO/02_主站止血/新闻页title延迟抽样_20261201.json', JSON.stringify(all, null, 2));
console.log(JSON.stringify(all, null, 2));
