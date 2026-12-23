import fs from 'node:fs';
import { getTabs, newTab, connect, sleep } from './cdp.mjs';

const STATE = 'C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/auto-tab.json';

export async function getAutoTab() {
  let st = null;
  try { st = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch {}
  if (st?.ws) {
    try {
      const tabs = await getTabs();
      const t = tabs.find(x => x.id === st.id && x.webSocketDebuggerUrl);
      if (t) return await connect(t.webSocketDebuggerUrl);
    } catch {}
  }
  const t = await newTab('https://waimao.office.163.com/#site?page=brand');
  fs.writeFileSync(STATE, JSON.stringify({ id: t.id, ws: t.webSocketDebuggerUrl }));
  const c = await connect(t.webSocketDebuggerUrl);
  await c.send('Page.enable');
  await c.send('Runtime.enable');
  return c;
}

export async function navTo(c, hash, waitMs = 5000) {
  await c.evaluate(`location.hash = ${JSON.stringify(hash)}`);
  await sleep(waitMs);
}

export async function dump(c, textLen = 6000) {
  return await c.evaluate(`(() => ({
    href: location.href,
    text: (document.body?.innerText||'').slice(0, ${textLen}),
    inputs: [...document.querySelectorAll('input,textarea')].slice(0,60).map(i=>({tag:i.tagName, type:i.type, ph:i.placeholder, val:(i.value||'').slice(0,120), cls:(i.className||'').slice(0,60)})),
    buttons: [...document.querySelectorAll('button')].slice(0,60).map(b=>(b.innerText||'').trim().slice(0,30))
  }))()`);
}

export { sleep };
