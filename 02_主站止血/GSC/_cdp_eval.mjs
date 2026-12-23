// Read-only Chrome DevTools Protocol evaluator for the user-authenticated GSC tab.
const targets = await (await fetch('http://127.0.0.1:9223/json/list')).json();
const t = targets.find(x => x.type === 'page' && x.url.includes('search.google.com/search-console'));
if (!t) throw new Error('GSC tab not found');
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let seq = 0;
const pending = new Map();
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? reject(m.error) : resolve(m.result);
  }
};
const call = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq; pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
if (process.env.GSC_NAVIGATE) {
  await call('Page.navigate', { url: process.env.GSC_NAVIGATE });
  await new Promise(resolve => setTimeout(resolve, Number(process.env.GSC_WAIT_MS || 6000)));
}
const expression = process.env.GSC_EXPR || 'JSON.stringify({title:document.title,url:location.href,text:document.body.innerText})';
const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
console.log(typeof r.result.value === 'string' ? r.result.value : JSON.stringify(r.result.value));
ws.close();
