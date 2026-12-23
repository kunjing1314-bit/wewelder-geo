const pages=await (await fetch('http://127.0.0.1:9222/json')).json();
const t=pages.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console'));
if(!t){console.log('NO_GSC_TAB');process.exit(1)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
await ev(`(()=>{const el=[...document.querySelectorAll('a,span,div')].find(e=>e.innerText&&e.innerText.trim()==='验证您的所有权');if(el)el.click();return 'click1'})()`);
await new Promise(r=>setTimeout(r,2500));
const btn=await ev(`(()=>{const el=[...document.querySelectorAll('a,button,span,div')].find(e=>e.innerText&&e.innerText.trim()==='开始验证');if(!el)return 'no';el.click();return 'clicked'})()`);
await new Promise(r=>setTimeout(r,7000));
console.log(JSON.stringify({btn,url:await ev('location.href'),title:await ev('document.title'),body:(await ev('document.body.innerText')).slice(0,1200)},null,2));
ws.close();
