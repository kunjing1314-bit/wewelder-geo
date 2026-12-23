const pages=await (await fetch('http://127.0.0.1:9222/json')).json();
const t=pages.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console/sitemaps'));
if(!t){console.log('NO_TAB');process.exit(1)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
await ev(`(()=>{const i=document.querySelector('input[aria-label="输入站点地图网址"]');if(!i)return 'no';i.focus();return 'ok'})()`);
await call('Input.insertText',{text:'https://geo.wewelder.com/sitemap.xml'});
await new Promise(r=>setTimeout(r,600));
const val=await ev(`document.querySelector('input[aria-label="输入站点地图网址"]').value`);
const clicked=await ev(`(()=>{const b=[...document.querySelectorAll('button,div[role=button]')].find(e=>e.innerText&&e.innerText.trim()==='提交'&&e.offsetParent!==null&&!e.disabled);if(!b)return 'no';b.click();return 'ok'})()`);
await new Promise(r=>setTimeout(r,6000));
console.log(JSON.stringify({val,clicked,url:await ev('location.href'),body:(await ev('document.body.innerText')).slice(0,2000)},null,2));
ws.close();
