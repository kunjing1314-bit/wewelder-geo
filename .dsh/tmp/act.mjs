import { getTabs, connect, sleep } from './cdp.mjs';

export async function tabByUrlPart(part) {
  const tabs = await getTabs();
  const t = tabs.find(x => x.type === 'page' && x.url.includes(part));
  if (!t) throw new Error('no tab for ' + part);
  const c = await connect(t.webSocketDebuggerUrl);
  await c.send('Page.enable'); await c.send('Runtime.enable');
  return c;
}

export async function clickRect(c, x, y) {
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(60);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

export async function clickText(c, text, opts = {}) {
  const expr = `(() => {
    const els = [...document.querySelectorAll('button, a, span, div, p')].filter(e => (e.innerText||'').trim() === ${JSON.stringify(text)});
    return els.map(e => { const r = e.getBoundingClientRect(); return {tag:e.tagName, cls:(e.className||'').toString().slice(0,80), x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2), w:Math.round(r.width), h:Math.round(r.height), vis: r.width>0&&r.height>0, html: e.outerHTML.slice(0,300)}; });
  })()`;
  let arr = await c.evaluate(expr);
  if (opts.scrollTo) { await c.evaluate(`(() => { const e=[...document.querySelectorAll('*')].find(x=>(x.innerText||'').trim()===${JSON.stringify(opts.scrollTo)}); if(e) e.scrollIntoView({block:'center'}); })()`); await sleep(800); arr = await c.evaluate(expr); }
  const vis = arr.filter(a => a.vis && a.w > 0);
  if (!vis.length) return { ok: false, candidates: arr };
  const t = vis[0];
  await clickRect(c, t.x, t.y);
  return { ok: true, clicked: t, candidates: arr };
}

export { sleep };
