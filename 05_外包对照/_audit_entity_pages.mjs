import fs from 'node:fs';
const urls = [
  'https://www.weiching-tech.com/',
  'https://www.weiching-tech.com/about-us.html',
  'https://www.weiching-tech.com/support.html',
  'https://www.weiching-tech.com/news.html'
];
const out = [];
for (const url of urls) {
  const t = await (await fetch('http://127.0.0.1:9223/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let s = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const q = p.get(m.id); p.delete(m.id); m.error ? q.reject(m.error) : q.resolve(m.result); } };
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++s; p.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  await new Promise(r => setTimeout(r, 8000));
  const expr = `(() => {
    const text = document.body.innerText || '';
    const words = text.split(/\\s+/).filter(Boolean).length;
    const cnt = (re) => (text.match(re) || []).length;
    return JSON.stringify({
      url: location.href,
      title: document.title,
      h1: [...document.querySelectorAll('h1')].map(x => x.innerText.trim()),
      words,
      counts: {
        WEWELDER: cnt(/WEWELDER/gi),
        Changzhou: cnt(/Changzhou/gi),
        registeredTrademark: cnt(/registered trademark/gi),
        notAffiliated: cnt(/not affiliated|no affiliation/gi),
        officialWebsite: cnt(/weiching-tech\\.com/gi),
        czwchg: cnt(/czwchg/gi)
      },
      first300: text.replace(/\\s+/g, ' ').slice(0, 300)
    });
  })()`;
  const r = await call('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  out.push(JSON.parse(r.result.value));
  ws.close(); try { await fetch('http://127.0.0.1:9223/json/close/' + t.id); } catch {}
}
fs.writeFileSync('04_遗留项/实体页内容核对_20261201.json', JSON.stringify(out, null, 2), 'utf8');
for (const o of out) console.log(o.url, 'words=' + o.words, 'h1=' + o.h1.length, JSON.stringify(o.counts));
