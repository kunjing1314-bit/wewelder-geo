import { sleep, connect } from './cdp.mjs';

async function openTab(url) {
  const r = await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' });
  return (await r.json()).id;
}

const id = await openTab('https://waimao.office.163.com/#site?page=seoOptimize');
await sleep(9000);
const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const cur = list.find(x => x.id === id);
console.log('tab:', cur && cur.url);
const c = await connect(cur.webSocketDebuggerUrl);
await c.send('Page.enable');
await c.send('Page.bringToFront');
await sleep(2000);
// click 去设置 of Robots.txt card
const res = await c.evaluate(`(() => {
  const cards = [...document.querySelectorAll('button[data-track-component="SeoSettingEntryCard"]')];
  return cards.map(b => { const t = (b.closest('div')||b).innerText.replace(/\\n/g,' | ').slice(0,120); const r=b.getBoundingClientRect(); return {t, y:Math.round(r.y+r.height/2)}; });
})()`);
console.log(JSON.stringify(res));
c.close();
