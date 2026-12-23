import { getAutoTab, dump, sleep } from './autotab.mjs';
import fs from 'node:fs';

const hash = process.argv[2] || '#site?page=seoOptimize';
const c = await getAutoTab();
await c.send('Page.enable');
await c.send('Runtime.enable');
const url = 'https://waimao.office.163.com/' + hash;
await c.send('Page.navigate', { url });
await sleep(7000);
const d = await dump(c, Number(process.argv[3] || 9000));
console.log(JSON.stringify(d, null, 1));
const f = 'C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/nav-' + Date.now() + '.png';
console.log('shot:', await c.screenshot(f));
c.close();
