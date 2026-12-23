import { sleep, connect, newTab } from './cdp.mjs';

const tab = await newTab('https://waimao.office.163.com/#site?page=myDomain');
await sleep(12000);
const c = await connect(tab.webSocketDebuggerUrl);
await c.send('Page.enable');
await c.send('Page.bringToFront');
await sleep(2000);
console.log('href:', await c.evaluate('location.href'));
const t = await c.evaluate('document.body.innerText');
console.log('len', t.length, 'has解析', t.includes('解析'), 'has域名管理', t.includes('域名管理'));
const els = await c.evaluate(`(() => [...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='解析').map(el=>{const b=el.getBoundingClientRect();return {tag:el.tagName,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width),cls:(el.className||'').toString().slice(0,60)};}))()`);
console.log('解析:', JSON.stringify(els));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/dns4.png'));
c.close();
