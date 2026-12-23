const pages=await (await fetch('http://127.0.0.1:9222/json')).json();
const t=pages.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console'));
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const out=await ev(`JSON.stringify([...document.querySelectorAll('*')].map(e=>({tag:e.tagName,text:e.textContent||'',html:e.outerHTML||''})).filter(o=>o.text.includes('google1e242257e4304e55.html')&&o.text.length<200).slice(0,10).map(o=>({tag:o.tag,text:o.text,html:o.html.slice(0,400)})))`);
console.log(out);
ws.close();
