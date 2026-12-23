import { newTab, connect, sleep } from './cdp.mjs';

const tab = await newTab('https://waimao.office.163.com/#site?page=brand');
console.log('NEW TAB:', tab.id, tab.url);
const c = await connect(tab.webSocketDebuggerUrl);
await c.send('Page.enable');
await c.send('Runtime.enable');
await sleep(6000);
const info = await c.evaluate(`(() => ({
  href: location.href,
  title: document.title,
  text: (document.body?.innerText||'').slice(0, 4000),
  links: [...document.querySelectorAll('a,[role=menuitem],li')].map(e=>({t:(e.innerText||'').trim().replace(/\\n/g,'|').slice(0,40), h:e.getAttribute('href')})).filter(x=>x.h||x.t).slice(0,120)
}))()`);
console.log(JSON.stringify(info, null, 1));
const f = await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/brand-home.png');
console.log('shot:', f);
c.close();
