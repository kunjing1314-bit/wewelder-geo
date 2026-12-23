import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('/site/editor/'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Page.bringToFront');
await sleep(800);
const els = await c.evaluate(`(() => [...document.querySelectorAll('*')].filter(e => (e.innerText||'').trim()==='设置').map(e=>{const b=e.getBoundingClientRect();return {tag:e.tagName,cls:(e.className||'').toString().slice(0,60),x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width),h:Math.round(b.height),n:e.childElementCount};}))()`);
console.log(JSON.stringify(els));
const vis = els.filter(e=>e.w>0 && e.h>0);
if (vis.length) {
  const t = vis.sort((a,b)=>a.n-b.n)[0];
  console.log('click', t.x, t.y);
  await clickRect(c, t.x, t.y);
  await sleep(2500);
  const txt = await c.evaluate(`document.body.innerText.slice(0,3000)`);
  console.log(txt);
  console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/editor-set3.png'));
}
c.close();
