import { sleep } from './cdp.mjs';
import { openWaimao, bodyText } from './ui.mjs';

const c = await openWaimao();
// go to mySite
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=mySite"]'); if(a) a.click(); })()`);
await sleep(4000);
console.log('href:', await c.evaluate('location.href'));

// find 操作 trigger and its rect
const r = await c.evaluate(`(() => {
  const els=[...document.querySelectorAll('div,span')].filter(e=>(e.innerText||'').trim()==='操作');
  els.sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length);
  const el=els[0]; if(!el) return null;
  el.scrollIntoView({block:'center'});
  const b=el.getBoundingClientRect();
  return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2), cls:(el.className||'').toString().slice(0,60)};
})()`);
console.log('op trigger:', JSON.stringify(r));
if (r) {
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await sleep(1200);
  const items = await c.evaluate(`(() => {
    const panel=[...document.querySelectorAll('[class*=dropdown],[class*=Dropdown],[role=menu]')].map(e=>e).filter(e=>e.offsetParent);
    const txt=[...document.querySelectorAll('li,div')].filter(e=>/自定义代码|SEO优化/.test(e.innerText||'') && (e.innerText||'').length<40).map(e=>{const b=e.getBoundingClientRect();return {t:(e.innerText||'').trim(),x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};});
    return txt;
  })()`);
  console.log('items:', JSON.stringify(items));
}
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/mysite-op.png'));
c.close();
