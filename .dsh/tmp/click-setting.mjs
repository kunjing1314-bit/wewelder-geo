import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('seoOptimize'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Runtime.enable');
const r = await c.evaluate(`(() => {
  const btns = [...document.querySelectorAll('button[data-track-component="SeoSettingEntryCard"]')];
  if (!btns.length) return 'no-btns';
  btns[0].click();
  return 'clicked ' + btns.length;
})()`);
console.log(r);
await sleep(4000);
const after = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(t => t.type === 'page');
after.forEach(t => console.log('TAB:', t.id, '|', t.url));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/after-setting-click.png'));
c.close();
