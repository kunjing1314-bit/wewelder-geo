import { getTabs, connect, sleep } from './cdp.mjs';
import { clickRect } from './act.mjs';

const tabs = (await getTabs()).filter(t => t.type === 'page' && t.url.includes('waimao.office.163.com') && !t.url.includes('/site/editor/'));
const c = await connect(tabs[0].webSocketDebuggerUrl);
await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Page.bringToFront');
await sleep(600);

// ensure seoOptimize page
await c.evaluate(`(() => { const a=document.querySelector('a[href="#site?page=seoOptimize"]'); if(a) a.click(); })()`);
await sleep(4000);
console.log('href:', await c.evaluate('location.href'));
console.log('text head:', (await c.evaluate(`document.body.innerText`)).slice(0,1200));

// click the first SeoSettingEntryCard ("去设置")
const btn = await c.evaluate(`(() => { const b=document.querySelector('button[data-track-component="SeoSettingEntryCard"]'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2), w:Math.round(r.width)}; })()`);
console.log('card btn:', JSON.stringify(btn));
if (btn && btn.w) { await clickRect(c, btn.x, btn.y); await sleep(4000); }
console.log('href2:', await c.evaluate('location.href'));
const tabEls = await c.evaluate(`(() => [...document.querySelectorAll('*')].filter(e=>e.childElementCount===0 && ['页面设置','文章设置','商品设置','商品分类设置','图片描述设置','SEO偏好设置','自定义404页面'].includes((e.innerText||'').trim())).map(e=>{const b=e.getBoundingClientRect();return {t:(e.innerText||'').trim(),x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),w:Math.round(b.width)};}))()`);
console.log('tabs:', JSON.stringify(tabEls));
const seo = tabEls.find(t=>t.t==='SEO偏好设置');
if (seo) { await clickRect(c, seo.x, seo.y); await sleep(2500); console.log('SEO pref text:'); console.log((await c.evaluate('document.body.innerText')).slice(0,3000)); console.log('shot:', await c.screenshot('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/seo-pref.png')); }
c.close();
