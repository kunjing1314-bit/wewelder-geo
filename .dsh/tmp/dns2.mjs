import { sleep } from './cdp.mjs';
import { openWaimao } from './ui.mjs';

const c = await openWaimao();
const p = await c.evaluate(`(() => {
  const els=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='解析' && e.children.length<=1);
  if(!els.length) return null;
  const el=els[0]; el.scrollIntoView({block:'center'});
  const b=el.getBoundingClientRect();
  return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)};
})()`);
console.log('pos:', JSON.stringify(p));
if (p) {
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await sleep(5000);
  console.log('href:', await c.evaluate('location.href'));
  const tabs = await c.evaluate(`(() => [...document.querySelectorAll('*')].filter(e=>['解析','记录','添加记录','A记录','CNAME'].includes((e.innerText||'').trim())).map(e=>({t:(e.innerText||'').trim(), tag:e.tagName})).slice(0,20))()`);
  console.log('found:', JSON.stringify(tabs));
  const body = await c.evaluate('document.body.innerText');
  const i = body.indexOf('添加记录');
  console.log('addRecord idx', i);
  console.log(body.slice(Math.max(0, i - 800), i + 800));
  console.log('tabs now:', (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t=>t.type==='page').map(t=>t.url).join('\n'));
  console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/dns2.png'));
}
c.close();
