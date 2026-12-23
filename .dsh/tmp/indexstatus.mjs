import { sleep } from './cdp.mjs';
import { openWaimao, bodyText } from './ui.mjs';

const c = await openWaimao();
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=seoOptimize"]'); if(a) a.click(); })()`);
await sleep(3500);
const r = await c.evaluate(`(() => {
  const els=[...document.querySelectorAll('div,span,a,button')].filter(e=>(e.innerText||'').trim()==='点击查看网站收录情况');
  const el=els[0]; if(!el) return null;
  el.scrollIntoView({block:'center'});
  const b=el.getBoundingClientRect();
  return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)};
})()`);
console.log('link pos:', JSON.stringify(r));
if (r) {
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await sleep(3000);
}
console.log('href:', await c.evaluate('location.href'));
const t = await bodyText(c);
const i = t.indexOf('网站收录');
console.log(t.slice(Math.max(0, i - 300)).slice(0, 2200));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/index-status.png'));
c.close();
