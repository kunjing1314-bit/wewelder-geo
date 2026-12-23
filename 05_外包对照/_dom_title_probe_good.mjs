import fs from 'node:fs';
const slug='ESAB-Style-3';const url='https://www.weiching-tech.com/category/'+slug+'.html';
const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
await new Promise(r=>setTimeout(r,10000));
const expr=`JSON.stringify({
 h1:[...document.querySelectorAll('h1')].map(e=>({text:e.innerText.trim().slice(0,100),cls:String(e.className).slice(0,100),html:e.outerHTML.slice(0,400)})),
 labels:[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&/ESAB Style/i.test((e.innerText||'').trim())&&(e.innerText||'').trim().length<40).map(e=>({tag:e.tagName,cls:String(e.className).slice(0,100),text:e.innerText.trim().slice(0,80),html:e.outerHTML.slice(0,300)})).slice(0,10)
})`;
const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true});
const v=JSON.parse(r.result.value);
fs.writeFileSync('02_主站止血/分类页标题DOM_对照ESAB3_20261201.json',JSON.stringify(v,null,2),'utf8');
console.log(JSON.stringify(v,null,2));
await fetch('http://127.0.0.1:9223/json/close/'+t.id);
