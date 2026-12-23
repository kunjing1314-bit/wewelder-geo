const PORT = 9222;
const queries = process.argv.slice(2);
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
const evalJs = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
for (const q of queries) {
  await send('Page.navigate', { url: `https://www.baidu.com/s?wd=${encodeURIComponent(q)}` });
  await new Promise(r => setTimeout(r, 3500));
  const data = await evalJs(`(() => {
    const items = [...document.querySelectorAll('#content_left h3')].slice(0, 10).map(h => {
      const a = h.closest('a') || h.querySelector('a');
      return { title: h.innerText.trim(), href: a?.href || '' };
    });
    return { title: document.title, items, body: document.body.innerText.slice(0, 300) };
  })()`);
  console.log('\n### ' + q + ' | ' + data.title);
  data.items.forEach((it, i) => console.log(`${i + 1}. ${it.title}\n   ${it.href}`));
  if (!data.items.length) console.log(data.body.replace(/\n/g, ' '));
}
ws.close();
