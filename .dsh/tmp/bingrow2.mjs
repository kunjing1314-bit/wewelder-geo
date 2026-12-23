import { sleep } from './cdp.mjs';
import { openWaimao } from './ui.mjs';

const c = await openWaimao();
const getTabs = async () => (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page').map(t => t.url);
const before = await getTabs();
const p = await c.evaluate(`(() => { const els=[...document.querySelectorAll('[data-track-action="handleSiteMapJumpClick"]')]; const el=els[1]; el.scrollIntoView({block:'center'}); const b=el.getBoundingClientRect(); return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2), txt:(el.parentElement.parentElement.innerText||'').replace(/\\n/g,' | ')}; })()`);
console.log('row:', p);
await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
await sleep(3000);
const after = await getTabs();
console.log('new tabs:', after.filter(u => !before.includes(u)));
console.log('href:', await c.evaluate('location.href'));
c.close();
