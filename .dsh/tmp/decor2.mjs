import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('waimao.office.163.com'));
const target = tabs[0];
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');

const cands = await c.evaluate(`(() => {
  return [...document.querySelectorAll('*')].filter(e => (e.innerText||'').trim()==='装修' && e.childElementCount===0).map(e=>{const b=e.getBoundingClientRect();return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width)};});
})()`);
console.log('装修 candidates:', JSON.stringify(cands));
if (cands.length) { await clickRect(c, cands[0].x, cands[0].y); console.log('clicked'); }
await sleep(7000);
const after = await getTabs();
for (const t of after.filter(t=>t.type==='page')) console.log(t.id, '|', t.title, '|', t.url);
c.close();
