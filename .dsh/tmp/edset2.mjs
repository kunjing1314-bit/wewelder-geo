import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('/site/editor/'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Page.bringToFront');
await sleep(1000);
// left rail 设置 icon
await clickRect(c, 29, 427);
await sleep(2500);
const d = await c.evaluate(`(() => ({ text: (document.body?.innerText||'').slice(0,3000) }))()`);
console.log(d.text);
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/editor-set2.png'));
c.close();
