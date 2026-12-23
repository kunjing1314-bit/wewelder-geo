import fs from 'node:fs';
const pages=[
 ['Binzel-Style-M6x6mm-12mm-Contact-Tips.html',['M6x6','M6X6','M6x25','M6X25']],
 ['Binzel-Style-M6x8mm-09mm-Contact-Tips.html',['M6x8','M6X8','M6x28','M6X28']],
 ['MEGAFLEX-Welding-Cable-25mm.html',['MEGAFLEX','PROFLEX','25mm','70mm']],
];
const out=[];let next=0;
async function one([slug,terms]){
 let t;
 try{
  const url='https://www.weiching-tech.com/products/'+slug;
  t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
  const call=(method,params={})=>new Promise((res,rej)=>{const id=++s;p.set(id,{resolve:res,reject:rej});ws.send(JSON.stringify({id,method,params}))});
  await new Promise(r=>setTimeout(r,6000));
  const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),text:document.body.innerText.slice(0,12000)})`,returnByValue:true});
  const v=JSON.parse(r.result.value);const text=v.text||'';
  const counts=Object.fromEntries(terms.map(x=>[x,(text.match(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'))||[]).length]));
  out.push({slug,title:v.title,h1:v.h1,counts,excerpt:text.replace(/\s+/g,' ').slice(0,800)});
  ws.close();
 }catch(e){out.push({slug,error:String(e?.message||e)})}
 finally{if(t){try{await fetch('http://127.0.0.1:9223/json/close/'+t.id)}catch{}}}
}
await Promise.all(Array.from({length:3},async()=>{while(true){const i=next++;if(i>=pages.length)break;await one(pages[i])}}));
fs.writeFileSync('02_主站止血/尺寸类3页_正文一致性_20261201.json',JSON.stringify(out,null,2),'utf8');
for(const o of out)console.log('\n',o.slug,'|',o.title,'|',JSON.stringify(o.h1),'|',JSON.stringify(o.counts),'\n',o.excerpt?.slice(0,400));
