import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('seoContentPage'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');

// go back to mySite
await c.evaluate(`location.hash = '#site?page=mySite'`);
await sleep(4000);
// click the 操作 button near site card
let r = await c.evaluate(`(() => {
  const btns = [...document.querySelectorAll('button,[role=button],span,div')].filter(e => (e.innerText||'').trim()==='操作' || (e.innerText||'').trim()==='操作');
  return btns.map(e=>{const b=e.getBoundingClientRect(); return {tag:e.tagName,cls:(e.className||'').toString().slice(0,70),x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width),html:e.outerHTML.slice(0,220)};});
})()`);
console.log('操作 candidates:', JSON.stringify(r, null, 1));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/mysite.png'));
c.close();
