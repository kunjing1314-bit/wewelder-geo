import { sleep } from './cdp.mjs';
import { openWaimao } from './ui.mjs';

const c = await openWaimao();
console.log('href:', await c.evaluate('location.href'));

const rows = await c.evaluate(`(() => {
  const clicks = [...document.querySelectorAll('[data-track-action="handleSiteMapJumpClick"]')];
  return clicks.map((el, i) => {
    let p = el, guard = 0, name = '';
    while (p && guard++ < 6) { p = p.parentElement; if (!p) break; const t = (p.innerText||'').replace(/\\n/g,' | '); if (t.includes('点击查看')) { name = t; break; } }
    const b = el.getBoundingClientRect();
    return { i, name: name.slice(0,120), x: Math.round(b.x+b.width/2), y: Math.round(b.y+b.height/2), vis: b.width>0 };
  });
})()`);
console.log(JSON.stringify(rows, null, 1));

const bing = rows.find(r => r.name.includes('BingSiteAuth'));
if (bing) {
  await c.evaluate(`(() => { const els=[...document.querySelectorAll('[data-track-action="handleSiteMapJumpClick"]')]; els[${bing.i}].scrollIntoView({block:'center'}); })()`);
  await sleep(400);
  const p2 = await c.evaluate(`(() => { const els=[...document.querySelectorAll('[data-track-action="handleSiteMapJumpClick"]')]; const b=els[${bing.i}].getBoundingClientRect(); return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)}; })()`);
  console.log('click at', p2);
  const before = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page').map(t => t.url);
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p2.x, y: p2.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p2.x, y: p2.y, button: 'left', clickCount: 1 });
  await sleep(2500);
  const after = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page').map(t => t.url);
  console.log('new tabs:', after.filter(u => !before.includes(u)));
}
c.close();
