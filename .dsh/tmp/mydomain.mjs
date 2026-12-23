import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');
const r = await c.evaluate(`(() => { const a=[...document.querySelectorAll('a[href="#site?page=myDomain"]')][0]; if(!a) return 'no'; a.click(); return 'ok'; })()`);
console.log(r);
await sleep(5000);
const d = await c.evaluate(`(() => ({ href: location.href, text: (document.body?.innerText||'').slice(0,3000) }))()`);
console.log(d.href); console.log(d.text);
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/mydomain.png'));
c.close();
