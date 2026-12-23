import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');

// close any open dialog (取消)
const closed = await c.evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').trim()==='取消' && x.offsetParent); if(b){b.click(); return 'cancel';} return 'no-dialog'; })()`);
console.log(closed);
await sleep(1200);

const nav = await c.evaluate(`(() => { const a=[...document.querySelectorAll('a')].find(x=>x.getAttribute('href')==='#site?page=domainManage'); if(!a) return 'no-link'; a.click(); return 'ok'; })()`);
console.log('nav:', nav);
await sleep(4500);
const d = await c.evaluate(`(() => ({
  href: location.href,
  text: (document.body?.innerText||'').slice(0,3500)
}))()`);
console.log(d.href);
console.log(d.text);
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/domain-manage.png'));
c.close();
