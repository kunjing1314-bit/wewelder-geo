import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const urls=JSON.parse(fs.readFileSync(root+'/02_主站止血/GSC/GSC_83_URLs_20261201.json','utf8'));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
async function get(u,i){
  const c=new AbortController();const to=setTimeout(()=>c.abort(),20000);
  try{
    const r=await fetch(u,{headers:{'User-Agent':UA},signal:c.signal,redirect:'follow'});
    const html=await r.text();
    const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'';
    const canon=(html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)/i)||[])[1]||'';
    return {i,url:u,status:r.status,finalUrl:r.url,title:title.trim().replace(/\s+/g,' '),canonical:canon};
  }catch(e){return {i,url:u,status:0,error:String(e.message||e),title:'',canonical:''}}
  finally{clearTimeout(to)}
}
const out=[];let next=0;
await Promise.all(Array.from({length:4},async()=>{while(next<urls.length){const i=next++;out[i]=await get(urls[i],i);console.log(i+1+'/'+urls.length+' '+out[i].status+' '+urls[i].slice(-60));}}));
out.sort((a,b)=>a.i-b.i);
fs.writeFileSync(root+'/02_主站止血/GSC/GSC_83_实测_20261201.json',JSON.stringify(out,null,2),'utf8');
const st={};for(const r of out)st[r.status]=(st[r.status]||0)+1;console.log('STATUS',JSON.stringify(st));
for(const r of out.filter(x=>x.status!==200))console.log('BAD',r.status,r.url,r.error||'');
