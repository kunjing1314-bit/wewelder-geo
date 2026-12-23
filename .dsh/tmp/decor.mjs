import { getTabs, connect, sleep } from './cdp.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page');
const target = tabs.find(t => t.url.includes('waimao.office.163.com'));
const c = await connect(target.webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable');

// go back to mySite first
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=mySite"]'); if(a) a.click(); })()`);
await sleep(3500);

const before = (await getTabs()).map(t=>t.id).join(',');
const r = await c.evaluate(`(() => {
  const btn = [...document.querySelectorAll('.index-module--edit-btn--4JqYP')][0];
  if (!btn) return 'no-btn';
  btn.click(); return 'clicked';
})()`);
console.log(r);
await sleep(6000);
const after = await getTabs();
console.log('tabs:');
for (const t of after) console.log(t.id, '|', t.title, '|', t.url);
c.close();
