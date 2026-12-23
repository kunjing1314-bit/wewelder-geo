import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('waimao.office.163.com'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');
await c.send('Page.bringToFront');
await sleep(800);
const cands = await c.evaluate(`(() => [...document.querySelectorAll('*')].filter(e => e.childElementCount===0 && (e.innerText||'').trim()==='装修').map(e=>{const b=e.getBoundingClientRect();return {tag:e.tagName,cls:(e.className||'').toString().slice(0,60),x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width),h:Math.round(b.height)};}))()`);
console.log(JSON.stringify(cands));
if (cands.length) { await clickRect(c, cands[0].x, cands[0].y); await sleep(9000); }
else console.log('none; text sample:', await c.evaluate(`document.body.innerText.slice(0,300)`));
const after = await getTabs();
for (const t of after.filter(t=>t.type==='page')) console.log(t.id, '|', t.title, '|', t.url);
c.close();
