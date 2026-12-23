import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');

// list sidebar links
const links = await c.evaluate(`(() => [...document.querySelectorAll('a[href]')].map(a=>({h:a.getAttribute('href'), t:(a.innerText||'').trim()})).filter(x=>x.h.includes('#site')))()`);
console.log(JSON.stringify(links, null, 0));

// close modal by clicking 取消 located in dialog footer (rightmost)
const btn = await c.evaluate(`(() => {
  const bs=[...document.querySelectorAll('button')].filter(b=>(b.innerText||'').trim()==='取消');
  const cand=bs.map(b=>{const r=b.getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:r.width,h:r.height};}).filter(r=>r.w>0);
  return cand;
})()`);
console.log('cancel buttons:', JSON.stringify(btn));
if (btn.length) { await clickRect(c, btn[btn.length-1].x, btn[btn.length-1].y); await sleep(1000); }
const still = await c.evaluate(`(() => document.body.innerText.includes('粘贴JavaScript代码'))()`);
console.log('dialog still open:', still);
c.close();
