import { getTabs, connect } from './cdp.mjs';

const tabs = await getTabs();
const tab = tabs.find(t => t.type === 'page' && t.url.includes('waimao.office.163.com'));
if (!tab) { console.log('NO_TAB'); process.exit(1); }
console.log('TAB:', tab.title, tab.url);

const c = await connect(tab.webSocketDebuggerUrl);
const info = await c.evaluate(`(() => ({
  href: location.href,
  title: document.title,
  readyState: document.readyState,
  bodyTextLen: (document.body?.innerText||'').length,
  text: (document.body?.innerText||'').slice(0, 3000),
  links: [...document.querySelectorAll('a')].slice(0,40).map(a=>({t:(a.innerText||'').trim().slice(0,30), h:a.getAttribute('href')})),
  hasShadow: !!document.querySelector('*')?.shadowRoot
}))()`);
console.log(JSON.stringify(info, null, 1));
c.close();
