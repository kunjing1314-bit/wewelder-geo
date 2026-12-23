const ZONE='7c73fe1f50d9399093bb7b7f75a14d1d';
const files=[
  'https://geo.wewelder.com/tools/build.mjs',
  'https://geo.wewelder.com/tools/check.mjs',
  'https://geo.wewelder.com/tools/clean_urls.mjs',
  'https://geo.wewelder.com/tools/make_images.py',
  'https://geo.wewelder.com/DEMO_%E5%86%85%E5%AE%B9%E4%B8%8E%E7%BB%B4%E6%8A%A4%E6%B8%85%E5%8D%95.md'
];
const pages=await (await fetch('http://127.0.0.1:9224/json')).json();
const page=pages.find(t=>t.type==='page'&&t.url.includes('dash.cloudflare.com'));
if(!page) throw new Error('no dashboard page');
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let id=0;const pending=new Map();
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)}};
const send=(method,params={})=>new Promise((a,b)=>{const n=++id;pending.set(n,{resolve:a,reject:b});ws.send(JSON.stringify({id:n,method,params}))});
const ev=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const body={files};
const expr=`(async()=>{const r=await fetch('/api/v4/zones/${ZONE}/purge_cache',{method:'POST',credentials:'include',headers:{'content-type':'application/json',accept:'application/json'},body:${JSON.stringify(JSON.stringify(body))}});return {status:r.status,json:await r.json()}})()`;
const out=await ev(expr);
console.log(JSON.stringify(out,null,2));
ws.close();
