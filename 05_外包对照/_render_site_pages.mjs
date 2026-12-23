import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const sm=fs.readFileSync(root+'/02_主站止血/GSC/sitemap_20261201.xml','utf8');
const urls=[...new Set([...sm.matchAll(/<loc>([^<]*\/site-page\/[^<]+)<\/loc>/g)].map(m=>m[1]))];
const out=[]; let next=0;
async function one(url){
  let t;
  try{
    t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
    const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
    let s=0; const p=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result);}};
    const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++s;p.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
    await new Promise(r=>setTimeout(r,6000));
    const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,url:location.href,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),bodyLen:document.body.innerText.length})`,returnByValue:true,awaitPromise:true});
    out.push({requested:url,status:'ok',...JSON.parse(r.result.value)});
    ws.close();
  }catch(e){ out.push({requested:url,status:'ERR',error:String(e?.message||e)}); }
  finally{ if(t){ try{ await fetch('http://127.0.0.1:9223/json/close/'+t.id); }catch{} } }
}
await Promise.all(Array.from({length:4},async()=>{ while(true){ const i=next++; if(i>=urls.length) break; await one(urls[i]); console.log(out.length+'/'+urls.length); } }));
out.sort((a,b)=>a.requested.localeCompare(b.requested));
fs.writeFileSync(root+'/02_主站止血/GSC/site_page_23_render_20261201.json',JSON.stringify(out,null,2),'utf8');
const ok=out.filter(o=>o.status==='ok');
const sum={total:urls.length,ok:ok.length,h1_0:ok.filter(o=>o.h1.length===0).length,h1_1:ok.filter(o=>o.h1.length===1).length,h1_multi:ok.filter(o=>o.h1.length>1).length,err:out.filter(o=>o.status==='ERR').length};
console.log(JSON.stringify(sum));
console.log(ok.filter(o=>o.h1.length!==1).map(o=>o.requested.split('/').pop()+' => '+JSON.stringify(o.h1)).join('\n'));
