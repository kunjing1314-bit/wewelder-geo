import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('seoContentPage'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');
await sleep(2500);
const d = await c.evaluate(`(() => ({
  href: location.href,
  text: (document.body?.innerText||'').slice(0,12000),
  inputs: [...document.querySelectorAll('input,textarea')].slice(0,100).map(i=>({tag:i.tagName,type:i.type,ph:(i.placeholder||'').slice(0,60),val:(i.value||'').slice(0,200)})),
  tabs: [...document.querySelectorAll('[role=tab],.lx-tabs-tab,.ant-tabs-tab')].map(e=>(e.innerText||'').trim()).slice(0,40)
}))()`);
console.log(JSON.stringify(d, null, 1));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/seo-content.png'));
c.close();
