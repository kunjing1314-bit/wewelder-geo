const pages=await (await fetch('http://127.0.0.1:9222/json')).json();
const t=pages.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console/welcome'))||pages.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console'));
if(!t){console.log('NO_TAB');process.exit(1)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const clicked=await ev(`(()=>{const el=[...document.querySelectorAll('a,span,div,button')].find(e=>e.innerText&&e.innerText.trim()==='已开始使用了？请先完成验证');if(!el)return 'no';el.click();return 'ok'})()`);
await new Promise(r=>setTimeout(r,5000));
console.log(JSON.stringify({clicked,url:await ev('location.href'),body:(await ev('document.body.innerText')).slice(0,3000)},null,2));
ws.close();
