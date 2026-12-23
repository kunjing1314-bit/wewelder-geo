import fs from 'node:fs';
const slugs=['BND-Style','Pana-Style','Tweco-Style'];
const rows=[];
for(const slug of slugs){
  const url='https://www.weiching-tech.com/category/'+slug+'.html';
  const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
  let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
  const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
  await new Promise(r=>setTimeout(r,8500));
  const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,h1:[...document.querySelectorAll('h1')].map(e=>e.innerText.trim()),titleEl:[...document.querySelectorAll('.product-category1-title-container-text')].map(e=>({tag:e.tagName,text:e.innerText.trim()}))})`,returnByValue:true});
  rows.push({slug,...JSON.parse(r.result.value)});
  console.log(slug,'=>',JSON.stringify(rows.at(-1).h1),JSON.stringify(rows.at(-1).titleEl));
  ws.close();await fetch('http://127.0.0.1:9223/json/close/'+t.id);
}
fs.writeFileSync('02_主站止血/父分类标题对照_20261201.json',JSON.stringify(rows,null,2),'utf8');
