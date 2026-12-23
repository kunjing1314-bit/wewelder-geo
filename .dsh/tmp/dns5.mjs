import { sleep, connect, getTabs } from './cdp.mjs';

const tabs = await getTabs(9222);
const target = tabs.filter(t => t.type === 'page' && t.url.includes('page=myDomain')).pop();
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Page.bringToFront');
await sleep(800);

const p = await c.evaluate(`(() => { const els=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='解析'); els[0].scrollIntoView({block:'center'}); const b=els[0].getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}; })()`);
console.log('click at', p);
await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
await sleep(6000);
console.log('href:', await c.evaluate('location.href'));
const t = await c.evaluate('document.body.innerText');
console.log('len', t.length, 'has添加记录', t.includes('添加记录'), 'hasCNAME', t.includes('CNAME'), 'hasTXT', t.includes('TXT'), 'hasMX', t.includes('MX'));
const i = t.indexOf('记录');
console.log(t.slice(Math.max(0, i - 600), i + 1500));
console.log('new tabs:', (await getTabs(9222)).filter(x=>x.type==='page').map(x=>x.url).join('\n'));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/dns5.png'));
c.close();
