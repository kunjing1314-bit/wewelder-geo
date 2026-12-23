import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('/site/editor/'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');
await c.send('Page.bringToFront');
await sleep(3000);
const d = await c.evaluate(`(() => ({
  href: location.href,
  text: (document.body?.innerText||'').slice(0,3000),
  iframes: [...document.querySelectorAll('iframe')].map(f=>f.src).slice(0,5)
}))()`);
console.log(d.href);
console.log(d.text);
console.log('iframes:', JSON.stringify(d.iframes));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/editor.png'));
c.close();
