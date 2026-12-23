import { sleep, connect, getTabs } from './cdp.mjs';

const tabs = await getTabs(9222);
const t = tabs.filter(x => x.type === 'page' && x.url.includes('myhostadmin')).pop();
const c = await connect(t.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Page.bringToFront');
await sleep(800);

const p = await c.evaluate(`(() => {
  const links=[...document.querySelectorAll('a')].filter(a=>/域名解析/.test(a.innerText||''));
  if(!links.length) return null;
  const a=links[0]; const b=a.getBoundingClientRect();
  return {href:a.getAttribute('href'), text:(a.innerText||'').trim(), x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)};
})()`);
console.log('link:', JSON.stringify(p));
if (p) {
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await sleep(4000);
}
console.log('url:', await c.evaluate('location.href'));
console.log('title:', await c.evaluate('document.title'));
const body = await c.evaluate('document.body.innerText');
console.log((body || '').slice(0, 2500));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/dnsrec.png'));
c.close();
