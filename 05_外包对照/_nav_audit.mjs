import fs from 'node:fs';
const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent('https://www.weiching-tech.com/'),{method:'PUT'})).json();
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
async function ev(expr){const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value}
await new Promise(r=>setTimeout(r,8000));
const home=JSON.parse(await ev(`JSON.stringify({
 headerText:(document.querySelector('header')||document.body).innerText.slice(0,2000),
 navLinks:[...document.querySelectorAll('header a, nav a')].map(a=>({t:(a.innerText||'').trim().slice(0,60),h:a.getAttribute('href')})),
 allSitePage:[...new Set([...document.querySelectorAll('a[href*="/site-page/"]')].map(a=>a.getAttribute('href')))],
 allCategory:[...new Set([...document.querySelectorAll('a[href*="/category/"]')].map(a=>a.getAttribute('href')))],
 allProduct:[...new Set([...document.querySelectorAll('a[href*="/products/"]')].map(a=>a.getAttribute('href')))].slice(0,10)
})`));
// navigate to catalog hash page
const catalog='https://www.weiching-tech.com/site-page/01d1abea68454369.html';
await call('Page.navigate',{url:catalog});await new Promise(r=>setTimeout(r,9000));
const cat=JSON.parse(await ev(`JSON.stringify({
 title:document.title,
 h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),
 categoryLinks:[...new Set([...document.querySelectorAll('a[href*="/category/"]')].map(a=>a.getAttribute('href')))],
 categoryLinkCount:document.querySelectorAll('a[href*="/category/"]').length,
 body:(document.body.innerText||'').slice(0,800)
})`));
const out={home,catalog:{url:catalog,...cat}};
fs.writeFileSync('02_主站止血/导航与分类入口核查_20261201.json',JSON.stringify(out,null,2),'utf8');
console.log('home navLinks',home.navLinks.length,'sitePage',home.allSitePage.length,'category',home.allCategory.length,'product',home.allProduct.length);
console.log('catalog h1',cat.h1.join('|'),'categoryLinks',cat.categoryLinks.length,'count',cat.categoryLinkCount);
console.log('catalog first links',cat.categoryLinks.slice(0,10).join('\n'));
await fetch('http://127.0.0.1:9223/json/close/'+t.id);
