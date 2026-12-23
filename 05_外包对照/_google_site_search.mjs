const q=process.argv[2]||'site:geo.wewelder.com';
const t=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://www.google.com/search?q='+encodeURIComponent(q)),{method:'PUT'})).json();
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});return r.result.value};
await new Promise(r=>setTimeout(r,8000));
console.log(JSON.stringify({query:q,url:await ev('location.href'),title:await ev('document.title'),body:(await ev('document.body.innerText')).slice(0,2500)},null,2));
ws.close();
