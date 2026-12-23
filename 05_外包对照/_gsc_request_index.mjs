const target=process.argv[2]||'https://geo.wewelder.com/';
const js=await (await fetch('http://127.0.0.1:9222/json')).json();
const cur=js.find(x=>x.type==='page'&&x.url.includes('search.google.com/search-console/inspect'));
// Prefer existing inspect tab; else open search console.
let t=cur;
if(!t){
  t=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://search.google.com/search-console?resource_id=sc-domain%3Awewelder.com'),{method:'PUT'})).json();
}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});return r.result.value};
await new Promise(r=>setTimeout(r,3000));
console.log('before', await ev(`(()=>{const b=[...document.querySelectorAll('button,[role=button]')].find(e=>(e.innerText||'').trim()==='请求编入索引');return b?b.outerHTML.slice(0,300):'not found'})()`));
console.log('click', await ev(`(()=>{const b=[...document.querySelectorAll('button,[role=button]')].find(e=>(e.innerText||'').trim()==='请求编入索引');if(!b)return 'not found';b.click();return 'clicked'})()`));
await new Promise(r=>setTimeout(r,5000));
console.log(JSON.stringify({url:await ev('location.href'),body:(await ev('document.body.innerText')).slice(0,2500),buttons:(await ev(`[...document.querySelectorAll('button,[role=button]')].map(e=>(e.innerText||e.getAttribute('aria-label')||'').trim()).filter(Boolean).slice(0,50)`))},null,2));
ws.close();
