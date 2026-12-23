import { sleep } from './cdp.mjs';
import { openWaimao, clickText, bodyText } from './ui.mjs';

const c = await openWaimao();
const r = await clickText(c, '点击查看网站收录情况', { includes: true });
console.log('clicked:', JSON.stringify(r));
await sleep(3000);
const txt = await bodyText(c, 2500);
console.log(txt);
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/index-status2.png'));
c.close();
