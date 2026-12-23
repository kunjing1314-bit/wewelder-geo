import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');

const rects = await c.evaluate(`(() => {
  const els = [...document.querySelectorAll('*')].filter(e => (e.innerText||'').trim() === '操作' && e.childElementCount <= 2);
  return els.map(e => { const b = e.getBoundingClientRect(); return {tag:e.tagName, cls:(e.className||'').toString().slice(0,80), x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2), w:Math.round(b.width), h:Math.round(b.height), html:e.outerHTML.slice(0,200)}; });
})()`);
console.log(JSON.stringify(rects, null, 1));
for (const r of rects) {
  if (r.w > 0 && r.y > 0 && r.y < 975) {
    await clickRect(c, r.x, r.y);
    console.log('clicked at', r.x, r.y);
    break;
  }
}
await sleep(1800);
const menu = await c.evaluate(`(() => [...document.querySelectorAll('li,[role=menuitem],.lx-dropdown-menu-item,.lx-menu-item,div')].filter(e=>(e.innerText||'').trim().length>0 && (e.innerText||'').trim().length<20 && e.getBoundingClientRect().width>0 && e.getBoundingClientRect().x>1100).map(e=>({t:(e.innerText||'').trim(), cls:(e.className||'').toString().slice(0,50)})).slice(0,40))()`);
console.log('menu:', JSON.stringify(menu, null, 1));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/op-menu.png'));
c.close();
