import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const sm=fs.readFileSync(root+'/02_主站止血/GSC/sitemap_20261201.xml','utf8');
const urls=[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(u=>u.includes('/site-page/'));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
async function get(u){
 try{const r=await fetch(u,{headers:{'User-Agent':UA}});const h=await r.text();
 const t=(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'';
 const d=(h.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)||[])[1]||'';
 const h1=(h.match(/<h1[\s>]/gi)||[]).length;
 return {url:u,status:r.status,title:t.trim().replace(/\s+/g,' '),desc:d.slice(0,100),h1};
 }catch(e){return {url:u,status:0,error:e.message,title:'',desc:'',h1:0}}
}
const out=[];for(const u of urls){out.push(await get(u));console.log(out.length+'/'+urls.length+' '+out.at(-1).status+' '+u.slice(-40));}
fs.writeFileSync(root+'/02_主站止血/GSC/site_page_23_20261201.json',JSON.stringify(out,null,2),'utf8');
const lines=['url,status,title,desc,h1'].concat(out.map(r=>[r.url,r.status,r.title,r.desc,r.h1].map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(','))).join('\r\n');
fs.writeFileSync(root+'/02_主站止血/GSC/site_page_23_20261201.csv','\uFEFF'+lines,'utf8');
console.log('COUNT',out.length);
