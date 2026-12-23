import { sleep } from './cdp.mjs';
import { openWaimao, bodyText } from './ui.mjs';

const c = await openWaimao();
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=myDomain"]'); if(a) a.click(); })()`);
await sleep(7000);
console.log('href:', await c.evaluate('location.href'));
const t = await bodyText(c);
const i = t.indexOf('域名管理');
console.log(t.slice(Math.max(0, i - 200)).slice(0, 2600));
console.log('--- buttons/links ---');
console.log(JSON.stringify(await c.evaluate(`(() => [...document.querySelectorAll('button,a[role=button],[class*=linkStyle]')].map(e=>(e.innerText||'').trim()).filter(Boolean).slice(0,40))()`)));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/mydomain2.png'));
c.close();
