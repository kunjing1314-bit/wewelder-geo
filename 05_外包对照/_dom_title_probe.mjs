import fs from 'node:fs';
const slug='BND-Style-3';const url='https://www.weiching-tech.com/category/'+slug+'.html';
const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
await new Promise(r=>setTimeout(r,10000));
const expr=`JSON.stringify({
 bodyText:document.body.innerText.slice(0,900),
 labels:[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&/^(BND Style|BND|BND Style Welding Torches & Parts)$/.test((e.innerText||'').trim())).map(e=>({tag:e.tagName,cls:String(e.className).slice(0,80),html:e.outerHTML.slice(0,300)})).slice(0,10),
 h1area:[...document.querySelectorAll('div,section,header')].filter(e=>(e.innerText||'').trim().startsWith('BND Style')).slice(0,5).map(e=>e.outerHTML.slice(0,600))
})`;
const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true});
const v=JSON.parse(r.result.value);
fs.writeFileSync('02_主站止血/分类页标题DOM_示例BND3_20261201.json',JSON.stringify(v,null,2),'utf8');
console.log(v.bodyText);
console.log('LABELS',JSON.stringify(v.labels,null,2));
await fetch('http://127.0.0.1:9223/json/close/'+t.id);
