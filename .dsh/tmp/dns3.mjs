import { sleep } from './cdp.mjs';
import { openWaimao, bodyText } from './ui.mjs';

const c = await openWaimao();
console.log('href:', await c.evaluate('location.href'));
let t = await bodyText(c);
console.log('text len:', t.length, 'has解析:', t.includes('解析'));
if (!t.includes('解析')) { await sleep(8000); t = await bodyText(c); console.log('after wait len:', t.length, 'has解析:', t.includes('解析')); }
const p = await c.evaluate(`(() => {
  const els=[...document.querySelectorAll('*')].filter(e=>{const s=(e.innerText||'').trim(); return s==='解析' && s.length<4;});
  return els.map(el=>{const b=el.getBoundingClientRect(); return {tag:el.tagName, x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2), w:Math.round(b.width), cls:(el.className||'').toString().slice(0,50)};});
})()`);
console.log('解析 els:', JSON.stringify(p));
if (p.length) {
  const el = p.find(e => e.w > 0) || p[0];
  await c.evaluate(`(() => { const els=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='解析'); els[${p.indexOf(el)}].scrollIntoView({block:'center'}); })()`);
  await sleep(500);
  const p2 = await c.evaluate(`(() => { const els=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='解析'); const b=els[${p.indexOf(el)}].getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}; })()`);
  console.log('click', JSON.stringify(p2));
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p2.x, y: p2.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p2.x, y: p2.y, button: 'left', clickCount: 1 });
  await sleep(5000);
  console.log('after click href:', await c.evaluate('location.href'));
  const t2 = await bodyText(c);
  console.log('has 添加记录:', t2.includes('添加记录'), '| has CNAME:', t2.includes('CNAME'));
  const i = t2.indexOf('解析');
  console.log(t2.slice(Math.max(0,i-200), i+1200));
  console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/dns3.png'));
}
c.close();
