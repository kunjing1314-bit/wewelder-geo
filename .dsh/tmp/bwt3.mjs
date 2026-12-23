import { sleep, connect } from './cdp.mjs';

const url = process.argv[2] || 'https://www.bing.com/webmasters?siteUrl=https://www.weiching-tech.com/&state=verifySite';
const r = await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' });
const t = await r.json();
console.log('new tab', t.id, t.url);
await sleep(9000);
const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const cur = list.find(x => x.id === t.id);
console.log('tab now:', cur && cur.url, '|', cur && cur.title);
const c = await connect(t.webSocketDebuggerUrl);
await c.send('Page.enable');
const shot = await c.send('Page.captureScreenshot', { format: 'png' });
const fs = await import('node:fs');
fs.writeFileSync('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/bwt.png', Buffer.from(shot.result.data, 'base64'));
console.log('saved bwt.png');
c.close();
