import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('waimao.office.163.com') && !t.url.includes('/site/editor/'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Page.bringToFront');
await sleep(800);
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=seoOptimize"]'); if(a) a.click(); })()`);
await sleep(4000);
const els = await c.evaluate(`(() => [...document.querySelectorAll('*')].filter(e => e.childElementCount===0 && /收录情况|Bing|Google|百度/.test((e.innerText||'').trim()) && (e.innerText||'').trim().length<20).map(e=>{const b=e.getBoundingClientRect();return {t:(e.innerText||'').trim(),tag:e.tagName,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width),h:Math.round(b.height)};}).filter(x=>x.w>0&&x.h>0))()`);
console.log(JSON.stringify(els));
c.close();
