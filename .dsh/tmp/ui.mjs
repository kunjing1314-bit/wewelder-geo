import { getTabs, connect, sleep } from './cdp.mjs';

export async function openWaimao() {
  const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('waimao.office.163.com') && !t.url.includes('/site/editor/'));
  const c = await connect(tabs[0].webSocketDebuggerUrl);
  await c.send('Page.enable'); await c.send('Runtime.enable');
  await c.send('Page.bringToFront');
  await sleep(500);
  return c;
}

// Scroll element into view, then real-mouse click at its center.
export async function clickText(c, text, opts = {}) {
  const found = await c.evaluate(`(() => {
    const txt = ${JSON.stringify(text)};
    const els = [...document.querySelectorAll('body *')].filter(e => {
      const t = (e.innerText || '').trim();
      return t === txt || (${opts.includes ? 'true' : 'false'} && t.includes(txt));
    }).filter(e => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    if (!els.length) return null;
    // prefer smallest (leaf-most) element
    els.sort((a,b) => (a.innerText||'').length - (b.innerText||'').length);
    const e = els[0];
    e.scrollIntoView({block:'center'});
    const r = e.getBoundingClientRect();
    return {x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), w: Math.round(r.width), h: Math.round(r.height), tag: e.tagName, cls: (e.className||'').toString().slice(0,60)};
  })()`);
  if (!found) return null;
  await sleep(300);
  const cdm = await import('./cdp.mjs').then(m => m.sleep);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: found.x, y: found.y, button: 'none' });
  await sleep(120);
  await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: found.x, y: found.y, button: 'left', clickCount: 1 });
  await sleep(80);
  await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: found.x, y: found.y, button: 'left', clickCount: 1 });
  return found;
}

export async function bodyText(c, n = 4000) {
  return await c.evaluate(`(document.body.innerText||'').slice(0, ${n})`);
}
