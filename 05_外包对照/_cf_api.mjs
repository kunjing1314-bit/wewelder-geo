const PORT = 9224;
const path = process.argv[2] || '/api/v4/user';
const method = (process.argv[3] || 'GET').toUpperCase();
let bodyText = process.argv[4] || '';
if (bodyText.startsWith('@')) {
  const fs = await import('node:fs/promises');
  bodyText = await fs.readFile(bodyText.slice(1), 'utf8');
}
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = targets.find(t => t.type === 'page' && t.url.includes('dash.cloudflare.com'));
if (!page) { console.log(JSON.stringify({ error: 'no cloudflare page' })); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
const expr = `(async () => {
  const opts = { method: ${JSON.stringify(method)}, credentials: 'include', headers: { accept: 'application/json' } };
  ${bodyText ? `opts.headers['content-type'] = 'application/json'; opts.body = ${JSON.stringify(bodyText)};` : ''}
  const r = await fetch(${JSON.stringify(path)}, opts);
  const t = await r.text();
  return { status: r.status, ct: r.headers.get('content-type'), text: t.slice(0, 6000) };
})()`;
const out = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
console.log(JSON.stringify(out.result.value, null, 2));
ws.close();
