import { getAutoTab, sleep } from './autotab.mjs';
const c = await getAutoTab();
const target = process.argv[2] || '#site?page=seoOptimize';
const r = await c.evaluate(`(() => {
  const a = document.querySelector('a[href="${target}"]');
  if (a) { a.click(); return 'clicked-a'; }
  const el = [...document.querySelectorAll('*')].find(e => e.childElementCount===0 && (e.innerText||'').trim()==='SEO/GEO优化');
  if (el) { el.click(); return 'clicked-el'; }
  return 'not-found';
})()`);
console.log('click:', r);
await sleep(6000);
const d = await c.evaluate(`(() => ({ href: location.href, text: (document.body?.innerText||'').slice(0,7000) }))()`);
console.log(d.href);
console.log(d.text);
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/seo.png'));
c.close();
