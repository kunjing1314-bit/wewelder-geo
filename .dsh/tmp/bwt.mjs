import { sleep, connect, newTab } from './cdp.mjs';

const tab = await newTab('https://www.bing.com/webmasters/home');
await sleep(6000);
const c = await connect(tab.webSocketDebuggerUrl);
await c.send('Page.enable');
await c.send('Page.bringToFront');
await sleep(3000);
console.log('url:', await c.evaluate('location.href'));
console.log('title:', await c.evaluate('document.title'));
const t = await c.evaluate('document.body.innerText');
console.log((t || '').slice(0, 1500));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/bwt.png'));
c.close();
