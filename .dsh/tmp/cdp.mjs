// Minimal CDP helper for the user's Chrome (port 9222)
import fs from 'node:fs';

export async function getTabs(port = 9222) {
  const r = await fetch(`http://127.0.0.1:${port}/json`);
  return await r.json();
}

export async function newTab(url, port = 9222) {
  const r = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  if (!r.ok) throw new Error('newTab failed ' + r.status);
  return await r.json();
}

export async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const pending = new Map();
  let id = 0;
  const events = [];
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = (e) => rej(new Error('ws error')); });
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) rej(new Error(JSON.stringify(msg.error))); else res(msg.result);
    } else if (msg.method) events.push(msg);
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id; pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
    setTimeout(() => { if (pending.has(i)) { pending.delete(i); rej(new Error('timeout ' + method)); } }, 30000);
  });
  const evaluate = async (expression, opts = {}) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: opts.awaitPromise !== false, returnByValue: true, userGesture: opts.userGesture !== false });
    if (r.exceptionDetails) throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails).slice(0, 800));
    return r.result?.value;
  };
  const screenshot = async (file) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    return file;
  };
  const close = () => ws.close();
  return { send, evaluate, screenshot, close, events };
}

export function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
