import { getAutoTab, sleep } from './autotab.mjs';
const c = await getAutoTab();
const label = process.argv[2] || '网站SEO内容设置';
const r = await c.evaluate(`(() => {
  const els = [...document.querySelectorAll('*')].filter(e => e.childElementCount===0 && (e.innerText||'').trim()===${JSON.stringify(label)});
  for (const el of els) {
    let p = el.parentElement;
    for (let i=0; i<6 && p; i++, p=p.parentElement) {
      const btns = [...p.querySelectorAll('button, a, span, div')].filter(b => (b.innerText||'').trim()==='去设置');
      if (btns.length) { btns[0].click(); return 'clicked in depth '+i; }
    }
  }
  return 'not-found';
})()`);
console.log('click:', r);
await sleep(7000);
const d = await c.evaluate(`(() => ({ href: location.href, text: (document.body?.innerText||'').slice(0,9000), inputs: [...document.querySelectorAll('input,textarea,select')].slice(0,80).map(i=>({tag:i.tagName,type:i.type,ph:i.placeholder||i.name||'',val:(i.value||'').slice(0,150)})) }))()`);
console.log(JSON.stringify(d, null, 1));
console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/seo-setting.png'));
c.close();
