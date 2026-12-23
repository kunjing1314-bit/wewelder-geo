const PORT = 9224;
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = targets.find(t => t.type === 'page' && t.url.includes('dash.cloudflare.com'));
if (!page) { console.log(JSON.stringify({ error: 'no cloudflare page' })); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
const expr = `(async () => {
  const r = await fetch('/api/v4/accounts/7e9df11ec5905d8348710808056ff3de/pages/projects', {
    method: 'POST',
    credentials: 'include',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'wewelder-geo', production_branch: 'main' })
  });
  const t = await r.text();
  return { status: r.status, text: t.slice(0, 6000) };
})()`;
const out = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
console.log(JSON.stringify(out.result.value, null, 2));
ws.close();
