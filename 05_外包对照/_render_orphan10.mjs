import fs from 'node:fs';
const slugs=['CascadeItem6a4914d4ead2','BND-Style-3','Tweco-Style-7','Binzel-Style-2','ESAB-PSF-Style-1','Kemppi-Style-1','Fronius-Style-6','Pana-Style-4','AutRobotic','Coaxial-Cable'];
const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent('https://www.weiching-tech.com/'),{method:'PUT'})).json();
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await call('Page.enable');await sleep(1500);
const rows=[];
for(const slug of slugs){
  const url='https://www.weiching-tech.com/category/'+slug+'.html';
  await call('Page.navigate',{url});await sleep(6500);
  const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,desc:(document.querySelector('meta[name="description"]')||{}).content||'',h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),h2:[...document.querySelectorAll('h2')].map(x=>x.innerText.trim()).slice(0,5),products:document.querySelectorAll('a[href*="/products/"]').length})`,returnByValue:true});
  rows.push({slug,url,...JSON.parse(r.result.value)});
  console.log(slug,rows.at(-1).title,'|',rows.at(-1).h1.join('|'));
}
fs.writeFileSync('02_主站止血/孤儿分类10_渲染信息_20261201.json',JSON.stringify(rows,null,2),'utf8');
await fetch('http://127.0.0.1:9223/json/close/'+t.id);
