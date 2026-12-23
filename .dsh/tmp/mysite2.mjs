import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Runtime.enable');

const r = await c.evaluate(`(() => {
  const a = [...document.querySelectorAll('a')].find(x => x.getAttribute('href')==='#site?page=mySite');
  if (!a) return 'no-link';
  a.click(); return 'clicked';
})()`);
console.log(r);
await sleep(4500);
const d = await c.evaluate(`(() => ({
  href: location.href,
  text: (document.body?.innerText||'').slice(0,5000),
  ops: [...document.querySelectorAll('button, [role=button]')].map(b=>({t:(b.innerText||'').trim().slice(0,20), cls:(b.className||'').toString().slice(0,60)})).filter(x=>x.t).slice(0,40)
}))()`);
console.log(JSON.stringify(d, null, 1));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/mysite2.png'));
c.close();
