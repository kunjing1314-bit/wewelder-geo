const pages=await (await fetch('http://127.0.0.1:9222/json')).json();
const t=pages.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console/sitemaps'));
if(!t){console.log('NO_TAB');process.exit(1)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});return r.result.value};
await call('Page.reload',{ignoreCache:true});await new Promise(r=>setTimeout(r,7000));
const rows=await ev(`JSON.stringify([...document.querySelectorAll('tr')].map(tr=>tr.innerText.replace(/\\s+/g,' ').trim()).filter(t=>t.includes('sitemap')))`);
console.log(rows);
ws.close();
