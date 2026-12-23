import { connect } from './cdp.mjs';

const tabs = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page');
for (const t of tabs) console.log(t.id, '|', t.url);
const target = tabs.find(t => t.url.includes('seoOptimize')) || tabs[0];
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Runtime.enable');
const r = await c.evaluate(`(() => {
  window.scrollTo(0, document.body.scrollHeight);
  const els = [...document.querySelectorAll('*')].filter(e => (e.innerText||'').trim() === '去设置').map(e => { const b = e.getBoundingClientRect(); return {tag:e.tagName, cls:(e.className||'').toString().slice(0,60), y:Math.round(b.y), h:Math.round(b.height), html:e.outerHTML.slice(0,200)}; });
  return { dpr: window.devicePixelRatio, vw: innerWidth, vh: innerHeight, els };
})()`);
console.log(JSON.stringify(r, null, 1));
await new Promise(r => setTimeout(r, 500));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/seo-bottom.png'));
c.close();
