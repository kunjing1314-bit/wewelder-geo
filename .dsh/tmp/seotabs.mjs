import { sleep } from './cdp.mjs';
import { openWaimao, bodyText } from './ui.mjs';

const c = await openWaimao();
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=seoOptimize"]'); if(a) a.click(); })()`);
await sleep(3500);
// click the 网站SEO内容设置 card's 去设置
const pos = await c.evaluate(`(() => {
  const cards=[...document.querySelectorAll('div')].filter(d=>(d.innerText||'').includes('网站SEO内容设置') && (d.innerText||'').includes('去设置') && (d.innerText||'').length<250);
  cards.sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length);
  const card=cards[0]; if(!card) return null;
  const btn=[...card.querySelectorAll('button,span,a')].find(e=>(e.innerText||'').trim()==='去设置');
  if(!btn) return null; btn.scrollIntoView({block:'center'});
  const b=btn.getBoundingClientRect();
  return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)};
})()`);
console.log('btn:', JSON.stringify(pos));
if (pos) {
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pos.x, y: pos.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pos.x, y: pos.y, button: 'left', clickCount: 1 });
  await sleep(4000);
}
console.log('href:', await c.evaluate('location.href'));
const tabs = await c.evaluate(`(() => [...document.querySelectorAll('[class*=tab],[role=tab]')].map(e=>(e.innerText||'').trim()).filter(Boolean).slice(0,20))()`);
console.log('tabs:', JSON.stringify(tabs));
// click each tab and dump text containing 验证/meta
for (const name of ['页面设置', 'SEO偏好设置', '商品设置', '图片描述设置', '自定义404页面']) {
  const p = await c.evaluate(`(() => {
    const els=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='${name}' && e.children.length<=2);
    const el=els[0]; if(!el) return null; el.scrollIntoView({block:'center'});
    const b=el.getBoundingClientRect(); return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)};
  })()`);
  if (!p) { console.log(name, '-> not found'); continue; }
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await sleep(2000);
  const t = await bodyText(c);
  const hit = /验证|msvalidate|meta|Meta/.test(t);
  console.log('===', name, 'has验证/meta:', hit);
  const lines = t.split('\n').filter(l => /验证|msvalidate|meta/i.test(l)).slice(0, 12);
  console.log(lines.join(' // '));
}
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/seo-tabs.png'));
c.close();
