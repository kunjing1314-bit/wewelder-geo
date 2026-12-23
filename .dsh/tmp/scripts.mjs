import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Runtime.enable');
const srcs = await c.evaluate(`(() => {
  const s = new Set();
  document.querySelectorAll('script[src]').forEach(x => s.add(x.src));
  performance.getEntriesByType('resource').filter(e=>e.initiatorType==='script').forEach(e=>s.add(e.name));
  return [...s];
})()`);
console.log(srcs.length);
console.log(srcs.join('\n'));
c.close();
