import { sleep } from './cdp.mjs';
import { openWaimao, clickText, bodyText } from './ui.mjs';

const c = await openWaimao();
console.log('start href:', await c.evaluate('location.href'));

// go to seoOptimize via sidebar anchor
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=seoOptimize"]'); if(a) a.click(); })()`);
await sleep(4000);
console.log('href:', await c.evaluate('location.href'));
let t = await bodyText(c, 600);
console.log(t.slice(0, 400));

// find the 站点地图 card + its 去设置 button
const card = await c.evaluate(`(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => (d.innerText||'').includes('站点地图') && (d.innerText||'').includes('去设置') && (d.innerText||'').length < 200);
  if (!cards.length) return null;
  cards.sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length);
  const card = cards[0];
  const btn = [...card.querySelectorAll('button, span, a')].find(e => (e.innerText||'').trim() === '去设置');
  if (!btn) return {err:'no-btn', card: card.innerText};
  const r = btn.getBoundingClientRect();
  return {x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), card: card.innerText.replace(/\\n/g,' | ')};
})()`);
console.log('card:', JSON.stringify(card));

if (card && card.x !== undefined) {
  await c.evaluate(`(() => { window.scrollTo(0, document.body.scrollHeight/2); })()`);
  await sleep(500);
  const card2 = await c.evaluate(`(() => {
    const cards = [...document.querySelectorAll('div')].filter(d => (d.innerText||'').includes('站点地图') && (d.innerText||'').includes('去设置') && (d.innerText||'').length < 200);
    cards.sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length);
    const card = cards[0]; if(!card) return null;
    const btn = [...card.querySelectorAll('button, span, a')].find(e => (e.innerText||'').trim() === '去设置');
    if (!btn) return null;
    btn.scrollIntoView({block:'center'});
    const r = btn.getBoundingClientRect();
    return {x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2)};
  })()`);
  console.log('btn pos:', JSON.stringify(card2));
  if (card2) {
    await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: card2.x, y: card2.y, button: 'left', clickCount: 1 });
    await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: card2.x, y: card2.y, button: 'left', clickCount: 1 });
    await sleep(4000);
  }
}
console.log('href after:', await c.evaluate('location.href'));
console.log((await bodyText(c, 3000)).slice(0, 2500));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/sitemap.png'));
c.close();
