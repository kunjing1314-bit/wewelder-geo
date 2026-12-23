const ACCT='7e9df11ec5905d8348710808056ff3de',ZONE='7c73fe1f50d9399093bb7b7f75a14d1d';
const pages=await (await fetch('http://127.0.0.1:9224/json')).json();
const page=pages.find(t=>t.type==='page'&&t.url.includes('dash.cloudflare.com'));
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)}};
const send=(method,params={})=>new Promise((a,b)=>{const n=++id;pending.set(n,{resolve:a,reject:b});ws.send(JSON.stringify({id:n,method,params}))});
const ev=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const out=await ev(`(async()=>{
 const q=async u=>{const r=await fetch(u,{credentials:'include',headers:{accept:'application/json'}});return {status:r.status,body:await r.json()}};
 return {
  dns:(await q('/api/v4/zones/${ZONE}/dns_records?name=geo.wewelder.com')).body,
  domain:(await q('/api/v4/accounts/${ACCT}/pages/projects/wewelder-geo/domains/geo.wewelder.com')).body,
  projects:(await q('/api/v4/accounts/${ACCT}/pages/projects')).body
 }})()`);
console.log(JSON.stringify(out,null,2));
ws.close();
