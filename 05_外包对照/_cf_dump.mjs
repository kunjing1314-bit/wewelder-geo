const PORT = 9224;
const arg2 = process.argv[2] || '';
const targetUrl = /^https?:/.test(arg2) ? arg2 : '';
const waitMs = Number(/^\d+$/.test(arg2) ? arg2 : (process.argv[3] || 6000));

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = targets.find(t => t.type === 'page' && t.url.includes('dash.cloudflare.com'));
if (!page) { console.log(JSON.stringify({ error: 'no cloudflare page' })); process.exit(1); }

const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id;
  pending.set(n, { resolve, reject });
  ws.send(JSON.stringify({ id: n, method, params }));
});
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

if (targetUrl) {
  await send('Page.navigate', { url: targetUrl });
  await new Promise(r => setTimeout(r, waitMs));
} else {
  await new Promise(r => setTimeout(r, 2000));
}

const expr = `(() => ({
  title: document.title,
  href: location.href,
  text: (document.body?.innerText || '').slice(0, 12000),
  links: [...document.querySelectorAll('a')].map(a => ({ t: (a.innerText || '').trim().slice(0,80), h: a.href })).filter(x => x.t || x.h.includes('pages')).slice(0,120),
  buttons: [...document.querySelectorAll('button')].map(b => (b.innerText || '').trim()).filter(Boolean).slice(0,80)
}))()`;
const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 2));
ws.close();
