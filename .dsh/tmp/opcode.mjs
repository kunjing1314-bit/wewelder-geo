import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');

// open dropdown
const r0 = await c.evaluate(`(() => { const e=[...document.querySelectorAll('.index-module--opt-btn--OIT86')][0]; const b=e.getBoundingClientRect(); return {x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)}; })()`);
await clickRect(c, r0.x, r0.y);
await sleep(1200);

// find menu item by text
const items = await c.evaluate(`(() => [...document.querySelectorAll('.ant-dropdown-menu-item, li, [role=menuitem]')].map(e=>{const b=e.getBoundingClientRect(); return {t:(e.innerText||'').trim(), x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2), w:Math.round(b.width)};}).filter(x=>x.t && x.w>0))()`);
console.log('items:', JSON.stringify(items));

const codes = items.find(i => i.t === '自定义代码') || items.find(i => i.t.includes('自定义代码'));
if (codes) {
  await clickRect(c, codes.x, codes.y);
  await sleep(2500);
}
const d = await c.evaluate(`(() => ({
  href: location.href,
  text: (document.body?.innerText||'').slice(0,4000),
  tas: [...document.querySelectorAll('textarea')].map(t=>({v:t.value, ph:t.placeholder, len:t.value.length}))
}))()`);
console.log(JSON.stringify(d, null, 1));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/custom-code.png'));
c.close();
