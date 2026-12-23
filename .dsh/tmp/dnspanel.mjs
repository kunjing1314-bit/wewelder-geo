import { sleep, connect, getTabs } from './cdp.mjs';

const tabs = await getTabs(9222);
const t = tabs.filter(x => x.type === 'page' && x.url.includes('myhostadmin')).pop();
console.log('tab:', t && t.url);
const c = await connect(t.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Page.bringToFront');
await sleep(2500);
console.log('url:', await c.evaluate('location.href'));
console.log('title:', await c.evaluate('document.title'));
const body = await c.evaluate('document.body.innerText');
console.log((body || '').slice(0, 1200));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/dnspanel.png'));
c.close();
