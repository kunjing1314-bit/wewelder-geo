import { sleep } from './cdp.mjs';
import { openWaimao, bodyText } from './ui.mjs';

const c = await openWaimao();
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=myDomain"]'); if(a) a.click(); })()`);
await sleep(9000);
console.log('href:', await c.evaluate('location.href'));
const rows = await c.evaluate(`(() => {
  const links=[...document.querySelectorAll('div,span,a,button')].filter(e=>(e.innerText||'').trim()==='解析');
  return links.map(el => { const b=el.getBoundingClientRect(); return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2), vis:b.width>0}; });
})()`);
console.log('解析 links:', JSON.stringify(rows));
const first = rows.find(r => r.vis && r.y > 100);
if (first) {
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: first.x, y: first.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: first.x, y: first.y, button: 'left', clickCount: 1 });
  await sleep(4000);
  const dt = await c.evaluate(`(() => { const ds=[...document.querySelectorAll('[role=dialog],[class*=modal],[class*=Modal],[class*=drawer]')].map(e=>(e.innerText||'')).filter(t=>t.length>20); return ds.slice(0,2); })()`);
  console.log('dialogs:', JSON.stringify(dt, null, 1).slice(0, 3000));
  console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/dns-dialog.png'));
}
c.close();
