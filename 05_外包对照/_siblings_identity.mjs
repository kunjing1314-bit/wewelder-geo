import fs from 'node:fs';
const slugs = [
 'Trafimet-Style-MIG-Torch-TMAX-1','Trafimet-Style-MIG-Torch-TMAX-2','Trafimet-Style-MIG-Torch-TMAX-3','Trafimet-Style-MIG-Torch-TMAX-4',
 'Trafimet-Style-MIG-Torch-MAXI','Trafimet-Style-MIG-Torch-MAXI-1','Trafimet-Style-MIG-Torch-PLUS',
 'Binzel-Style-MIG-Torch-A-1','Binzel-Style-MIG-Torch-A-2','Binzel-Style-MIG-Torch-A-3','Binzel-Style-MIG-Torch-A-4',
 'Binzel-Style-MIG-Torch-AT','Binzel-Style-MIG-Torch-AT-1','Binzel-Style-MIG-Torch-AT-2','Binzel-Style-MIG-Torch-AT-3','Binzel-Style-MIG-Torch-AT-4','Binzel-Style-MIG-Torch-AT-5'
];
const out=[]; let next=0;
async function one(slug){
 let t;
 try{
  const url='https://www.weiching-tech.com/products/'+slug+'.html';
  t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let s=0;const p=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
  const call=(method,params={})=>new Promise((res,rej)=>{const id=++s;p.set(id,{resolve:res,reject:rej});ws.send(JSON.stringify({id,method,params}))});
  await new Promise(r=>setTimeout(r,6000));
  const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),text:document.body.innerText.slice(0,800)})`,returnByValue:true});
  const v=JSON.parse(r.result.value);
  out.push({slug,title:v.title,h1:v.h1,excerpt:v.text.replace(/\s+/g,' ').slice(0,200)});
  ws.close();
 }catch(e){out.push({slug,error:String(e?.message||e)})}
 finally{if(t){try{await fetch('http://127.0.0.1:9223/json/close/'+t.id)}catch{}}}
}
await Promise.all(Array.from({length:3},async()=>{while(true){const i=next++;if(i>=slugs.length)break;await one(slugs[i])}}));
fs.writeFileSync('02_主站止血/同组产品页身份一致性_20261201.json',JSON.stringify(out,null,2),'utf8');
for(const o of out) console.log(o.slug,'|',o.title,'|',JSON.stringify(o.h1));
