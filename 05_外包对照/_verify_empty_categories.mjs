import fs from 'node:fs';
const cats=['Spool-Gun','ESAB-Style-2','Auto-Torch','MIG-Torch'];
const out=[];let next=0;
async function one(slug){
 let t;
 try{
  const url='https://www.weiching-tech.com/category/'+slug+'.html';
  t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
  let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
  const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
  await new Promise(r=>setTimeout(r,7000));
  const rr=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),links:[...new Set([...document.querySelectorAll('a[href*="/products/"]')].map(a=>a.getAttribute('href')))].length,text:document.body.innerText.replace(/\\s+/g,' ').slice(0,400)})`,returnByValue:true});
  const v=JSON.parse(rr.result.value);out.push({slug,status:'OK',...v});
  ws.close();
 }catch(e){out.push({slug,status:'ERR',error:String(e?.message||e)})}
 finally{if(t){try{await fetch('http://127.0.0.1:9223/json/close/'+t.id)}catch{}}}
}
await Promise.all(Array.from({length:2},async()=>{while(true){const i=next++;if(i>=cats.length)break;await one(cats[i])}}));
fs.writeFileSync('02_主站止血/空分类渲染复核_4页_20261201.json',JSON.stringify(out,null,2),'utf8');
for(const o of out) console.log(o.slug,'| products links:',o.links,'| H1:',JSON.stringify(o.h1),'|',o.text?.slice(0,220));
