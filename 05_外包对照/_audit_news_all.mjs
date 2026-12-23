import fs from 'node:fs';
const xml=fs.readFileSync('02_主站止血/GSC/sitemap_20261201.xml','utf8');
const urls=[...new Set([...xml.matchAll(/<loc>(https:\/\/www\.weiching-tech\.com\/news\/[^<]+)<\/loc>/g)].map(m=>m[1]))];
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const out=[];
for(const url of urls){
  let raw={};
  try{
    const r=await fetch(url,{headers:{'User-Agent':UA,'Accept-Language':'en-US,en;q=0.9'}});
    const h=await r.text();
    const t=(h.match(/<title[^>]*>([\s\S]*?)<\/title>/)||[])[1]||'';
    const d=(h.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)||h.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)||[])[1]||'';
    const h1=(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)||[])[1]||'';
    raw={status:r.status,bytes:h.length,title:t.trim(),description:d.trim(),h1_raw:h1.replace(/<[^>]+>/g,'').trim(),canonical:(h.match(/rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)||[])[1]||''};
  }catch(e){ raw={status:0,error:String(e.message||e)}; }
  let rendered={};
  try{
    const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
    const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
    let s=0; const p=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result);}};
    const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++s;p.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
    await new Promise(r=>setTimeout(r,5000));
    const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,finalUrl:location.href,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),bodyLen:document.body.innerText.length,desc:(document.querySelector('meta[name=description]')||{}).content||''})`,returnByValue:true,awaitPromise:true});
    rendered=JSON.parse(r.result.value); ws.close();
    try{ await fetch('http://127.0.0.1:9223/json/close/'+t.id); }catch{}
  }catch(e){ rendered={error:String(e.message||e)}; }
  out.push({url,raw,rendered}); console.error('done '+url);
}
fs.writeFileSync('02_主站止血/news_8_20261201.json',JSON.stringify(out,null,2),'utf8');
console.log(JSON.stringify(out.map(o=>({url:o.url,status:o.raw.status,title:o.raw.title,descLen:(o.raw.description||'').length,rawH1:o.raw.h1_raw,renderH1:o.rendered.h1,renderDescLen:(o.rendered.desc||'').length,finalUrl:o.rendered.finalUrl})),null,2));
