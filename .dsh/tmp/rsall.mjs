import { sleep } from './cdp.mjs';

const tab = await (await fetch('http://127.0.0.1:9222/json/new?https://www.myhostadmin.net/domain/rsall.asp', { method: 'PUT' })).json();
await sleep(5000);
const { connect } = await import('./cdp.mjs');
const c = await connect(tab.webSocketDebuggerUrl);
await c.send('Page.enable');
console.log('url:', await c.evaluate('location.href'));
console.log('title:', await c.evaluate('document.title'));
const body = await c.evaluate('document.body.innerText');
console.log((body || '').replace(/\n{2,}/g, '\n').slice(0, 2000));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/rsall.png'));
c.close();
