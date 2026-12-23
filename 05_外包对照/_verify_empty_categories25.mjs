import fs from 'node:fs';
const csv=fs.readFileSync('02_主站止血/分类页产品数_99_20261201.csv','utf8').split(/\r?\n/).filter(Boolean).slice(1).map(l=>{const [url,status,products]=l.split(',');return{url,status,products:+products}});
const cats=csv.filter(x=>x.products===0).map(x=>x.url.replace('/category/','').replace('.html',''));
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
  const rr=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,h1:(document.querySelector('h1')||{}).innerText||'',links:[...new Set([...document.querySelectorAll('a[href*="/products/"]')].map(a=>a.getAttribute('href')))].length,text:document.body.innerText.replace(/\\s+/g,' ').slice(0,300)})`,returnByValue:true});
  const v=JSON.parse(rr.result.value);out.push({slug,status:'OK',...v});
  ws.close();
 }catch(e){out.push({slug,status:'ERR',error:String(e?.message||e)})}
 finally{if(t){try{await fetch('http://127.0.0.1:9223/json/close/'+t.id)}catch{}}}
}
await Promise.all(Array.from({length:4},async()=>{while(true){const i=next++;if(i>=cats.length)break;await one(cats[i])}}));
fs.writeFileSync('02_主站止血/空分类渲染复核_25页_20261201.json',JSON.stringify(out,null,2),'utf8');
console.log('rendered',out.length,'with products',out.filter(o=>o.links>0).length,'empty',out.filter(o=>o.links===0).length,'errors',out.filter(o=>o.status==='ERR').length);
for(const o of out.filter(o=>o.links>0)) console.log('HAS PRODUCTS',o.slug,o.links,o.h1);
