import { openWaimao } from './ui.mjs';

const c = await openWaimao();
console.log('href:', await c.evaluate('location.href'));
const expr = `(() => {
  const rows = [...document.querySelectorAll('div,li,tr')].filter(d => ((d.innerText||'').includes('BingSiteAuth.xml') || (d.innerText||'').includes('sitemap.xml')) && (d.innerText||'').length < 300);
  rows.sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length);
  return rows.slice(0,3).map(r => ({
    text: (r.innerText||'').replace(/\\n/g,' | ').slice(0,140),
    links: [...r.querySelectorAll('a')].map(a=>({t:(a.innerText||'').trim(), href:a.getAttribute('href')})),
    html: r.outerHTML.replace(/\\s+/g,' ').slice(0,800)
  }));
})()`;
const out = await c.evaluate(expr);
console.log(JSON.stringify(out, null, 1));

// try clicking 点击查看 next to BingSiteAuth.xml
const pos = await c.evaluate(`(() => {
  const rows = [...document.querySelectorAll('div,li,tr')].filter(d => (d.innerText||'').includes('BingSiteAuth.xml') && (d.innerText||'').length < 200);
  rows.sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length);
  const r = rows[0]; if (!r) return null;
  const el = [...r.querySelectorAll('*')].find(e => (e.innerText||'').trim() === '点击查看');
  if (!el) return {err:'no-link'};
  el.scrollIntoView({block:'center'});
  const b = el.getBoundingClientRect();
  return {x: Math.round(b.x+b.width/2), y: Math.round(b.y+b.height/2), tag: el.tagName};
})()`);
console.log('pos:', JSON.stringify(pos));
if (pos && pos.x !== undefined) {
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pos.x, y: pos.y, button: 'left', clickCount: 1 });
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pos.x, y: pos.y, button: 'left', clickCount: 1 });
  await new Promise(r => setTimeout(r, 2500));
  const tabs = await (await fetch('http://127.0.0.1:9222/json')).json();
  console.log('tabs now:', tabs.filter(t => t.type === 'page').map(t => t.url).join('\n'));
  console.log('href now:', await c.evaluate('location.href'));
  console.log('dialog:', await c.evaluate(`(() => { const d=[...document.querySelectorAll('[role=dialog],[class*=modal],[class*=Modal]')].map(e=>(e.innerText||'').slice(0,300)).filter(Boolean); return d; })()`));
}
c.close();
