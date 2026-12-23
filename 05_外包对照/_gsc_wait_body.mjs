const js=await (await fetch('http://127.0.0.1:9222/json')).json();
const t=js.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console/inspect'));
if(!t){console.error('no inspect tab');process.exit(1)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});return r.result.value};
await new Promise(r=>setTimeout(r,Number(process.argv[2]||60000)));
console.log(JSON.stringify({url:await ev('location.href'),body:(await ev('document.body.innerText')).slice(0,3000),buttons:(await ev(`[...document.querySelectorAll('button,[role=button]')].map(e=>(e.innerText||e.getAttribute('aria-label')||'').trim()).filter(Boolean).slice(0,60)`))},null,2));
ws.close();
