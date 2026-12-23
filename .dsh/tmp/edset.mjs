import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('/site/editor/'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Page.bringToFront');
await sleep(1200);
const cands = await c.evaluate(`(() => [...document.querySelectorAll('*')].filter(e => e.childElementCount===0 && (e.innerText||'').trim()==='设置').map(e=>{const b=e.getBoundingClientRect();return {tag:e.tagName,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width)};}))()`);
console.log(JSON.stringify(cands));
if (cands.length) { await clickRect(c, cands[0].x, cands[0].y); await sleep(2500); }
const d = await c.evaluate(`(() => ({ text: (document.body?.innerText||'').slice(0,2500), iframes:[...document.querySelectorAll('iframe')].map(f=>f.src) }))()`);
console.log(d.text);
console.log('iframes:', JSON.stringify(d.iframes));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/editor-settings.png'));
c.close();
