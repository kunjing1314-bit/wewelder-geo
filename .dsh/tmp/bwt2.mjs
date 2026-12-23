import { sleep, newTab, connect } from './cdp.mjs';

const url = 'https://www.bing.com/webmasters?siteUrl=https://www.weiching-tech.com/&state=verifySite';
const tab = await newTab(url);
await sleep(8000);
const c = await connect(tab.webSocketDebuggerUrl);
await c.send('Page.enable');
await c.send('Page.bringToFront');
await sleep(3000);
console.log('url:', await c.evaluate('location.href'));
console.log('title:', await c.evaluate('document.title'));
const body = await c.evaluate('document.body.innerText');
console.log('loggedIn?', !/登录\s*$/.test((body || '').slice(-200)));
console.log((body || '').replace(/\n{2,}/g, '\n').slice(0, 1800));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/bwt-verify.png'));
c.close();
