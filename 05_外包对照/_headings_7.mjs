import fs from 'node:fs';
const slugs=['BND-Style-3','Tweco-Style-7','Binzel-Style-2','ESAB-PSF-Style-1','Kemppi-Style-1','Fronius-Style-6','Pana-Style-4'];
const rows=[];
for(const slug of slugs){
  const url='https://www.weiching-tech.com/category/'+slug+'.html';
  const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
  let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
  const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
  await new Promise(r=>setTimeout(r,9000));
  const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,heads:[...document.querySelectorAll('h1,h2,h3')].map(e=>({tag:e.tagName,text:e.innerText.trim().slice(0,80)})).slice(0,12)})`,returnByValue:true});
  rows.push({slug,...JSON.parse(r.result.value)});
  console.log(slug,'=>',rows.at(-1).heads.map(h=>h.tag+':'+h.text).join(' || '));
  ws.close();await fetch('http://127.0.0.1:9223/json/close/'+t.id);
}
fs.writeFileSync('02_主站止血/7页无H1_标题结构_20261201.json',JSON.stringify(rows,null,2),'utf8');
