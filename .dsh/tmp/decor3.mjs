import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('waimao.office.163.com'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');
await c.evaluate('window.focus()');
const st = await c.evaluate(`(() => ({ href: location.href, vis: document.visibilityState, h: window.innerHeight, w: window.innerWidth, has: document.body.innerText.includes('我的站点') }))()`);
console.log(JSON.stringify(st));
const cands = await c.evaluate(`(() => [...document.querySelectorAll('div,button,span')].filter(e => (e.innerText||'').trim()==='装修').map(e=>{const b=e.getBoundingClientRect();return {tag:e.tagName,cls:(e.className||'').toString().slice(0,50),x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width)};}))()`);
console.log(JSON.stringify(cands));
if (cands.length) {
  console.log('clicking', cands[0].x, cands[0].y);
  await clickRect(c, cands[0].x, cands[0].y);
  await sleep(8000);
}
const after = await getTabs();
for (const t of after.filter(t=>t.type==='page')) console.log(t.id, '|', t.title, '|', t.url);
c.close();
