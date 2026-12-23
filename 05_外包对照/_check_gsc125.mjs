import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const urls=JSON.parse(fs.readFileSync(root+'/02_主站止血/GSC/GSC_125_URLs_20261201.json','utf8'));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
async function get(u,i){
  const c=new AbortController();const to=setTimeout(()=>c.abort(),20000);
  try{
    const r=await fetch(u,{headers:{'User-Agent':UA},signal:c.signal,redirect:'follow'});
    const html=await r.text();
    const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'';
    const desc=(html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)||[])[1]||'';
    const canon=(html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)/i)||[])[1]||'';
    const h1=(html.match(/<h1[\s>]/gi)||[]).length;
    return {i,url:u,status:r.status,finalUrl:r.url,title:title.trim().replace(/\s+/g,' '),desc:desc.slice(0,160),canonical:canon,h1};
  }catch(e){return {i,url:u,status:0,error:String(e.message||e),title:'',desc:'',canonical:'',h1:0}}
  finally{clearTimeout(to)}
}
const out=[];const workers=4;let next=0;
await Promise.all(Array.from({length:workers},async()=>{while(next<urls.length){const i=next++;const r=await get(urls[i],i);out[i]=r;console.log(i+1+'/'+urls.length+' '+r.status+' '+urls[i].slice(-70));}}));
out.sort((a,b)=>a.i-b.i);
fs.writeFileSync(root+'/02_主站止血/GSC/GSC_125_实测_20261201.json',JSON.stringify(out,null,2),'utf8');
const hdr=['url','status','finalUrl','title','desc','canonical','h1'];
const csv=[hdr.join(',')].concat(out.map(r=>hdr.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(','))).join('\r\n');
fs.writeFileSync(root+'/02_主站止血/GSC/GSC_125_实测_20261201.csv','\uFEFF'+csv,'utf8');
const st={};for(const r of out)st[r.status]=(st[r.status]||0)+1;
console.log('STATUS',JSON.stringify(st));
