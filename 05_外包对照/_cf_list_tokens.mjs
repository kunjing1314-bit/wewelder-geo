const ACCT='7e9df11ec5905d8348710808056ff3de';
const pages=await (await fetch('http://127.0.0.1:9224/json')).json();
const page=pages.find(t=>t.type==='page'&&t.url.includes('dash.cloudflare.com'));
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)}};
const send=(method,params={})=>new Promise((a,b)=>{const n=++id;pending.set(n,{resolve:a,reject:b});ws.send(JSON.stringify({id:n,method,params}))});
const ev=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
const out=await ev(`(async()=>{const r=await fetch('/api/v4/accounts/${ACCT}/tokens?per_page=100',{credentials:'include',headers:{accept:'application/json'}});const j=await r.json();return (j.result||[]).map(t=>({id:t.id,name:t.name,status:t.status,expires:t.expires_on,last:t.last_used_on})).filter(t=>/dsh-|wewelder|manual|geo/i.test(t.name))})()`);
console.log(JSON.stringify(out,null,2));ws.close();
