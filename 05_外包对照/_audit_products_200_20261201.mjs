import fs from 'node:fs';
const xml = fs.readFileSync('02_主站止血/GSC/sitemap_20261201.xml','utf8');
const all = [...xml.matchAll(/<loc>(https:\/\/www\.weiching-tech\.com\/products\/[^<]+)<\/loc>/g)].map(m=>m[1]);
const uniq=[...new Set(all)];
const N=200, step=Math.max(1,Math.floor(uniq.length/N));
const sample=[]; for(let i=0;i<uniq.length && sample.length<N;i+=step) sample.push(uniq[i]);
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const BRANDS=['Binzel','Tweco','Fronius','Panasonic','ESAB','Kemppi','OTC','Miller','Bernard','Lincoln','TBI','Mechafin','Sumig','Abicor','Oximig','Trafimet','Weldcraft','WP-','WP17','WP18','WP26','AUT','Tregaskiss','BND','PSF'];
const out=[]; let idx=0;
async function one(u){
  const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),25000);
  try{
    const r=await fetch(u,{headers:{'user-agent':UA,'accept-encoding':'gzip, deflate, br'},signal:ctl.signal,redirect:'follow'});
    const html=await r.text();
    const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').replace(/\s+/g,' ').trim();
    const h1s=[...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>m[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
    const canon=html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)/i)?.[1]||'';
    const slug=decodeURIComponent(u.split('/products/')[1].replace(/\.html$/,''));
    const h1=h1s.join(' | ');
    const brandsInSlug=BRANDS.filter(b=>slug.toLowerCase().includes(b.toLowerCase()));
    const brandsInH1=BRANDS.filter(b=>h1.toLowerCase().includes(b.toLowerCase()));
    const mismatch=brandsInSlug.length&&brandsInH1.length&&!brandsInSlug.some(b=>brandsInH1.includes(b));
    out.push({idx:idx++,url:u,status:r.status,titleLen:title.length,h1Count:h1s.length,title,h1,canonical:canon.replace('https://www.weiching-tech.com',''),hasProduct:/"@type"\s*:\s*"Product"/.test(html),seoResidue:(html.match(/SEO Description for/gi)||[]).length,plasticResidue:(html.match(/medical components|plastic parts|drop test/gi)||[]).length,brandMismatch:mismatch,slugBrands:brandsInSlug.join('+'),h1Brands:brandsInH1.join('+')});
  }catch(e){ out.push({idx:idx++,url:u,status:'ERR',err:String(e.name||e).slice(0,80)}); }
  finally{ clearTimeout(t); }
}
let next=0;
await Promise.all(Array.from({length:10},async()=>{ while(true){ const i=next++; if(i>=sample.length) break; await one(sample[i]); } }));
out.sort((a,b)=>a.idx-b.idx);
const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
const cols=['idx','url','status','titleLen','h1Count','title','h1','canonical','hasProduct','seoResidue','plasticResidue','brandMismatch','slugBrands','h1Brands'];
fs.writeFileSync('02_主站止血/产品页抽检_200_20261201.csv','\uFEFF'+cols.join(',')+'\n'+out.map(r=>cols.map(c=>esc(r[c])).join(',')).join('\n'),'utf8');
const ok=out.filter(r=>r.status===200);
const s={total:out.length,http200:ok.length,non200:out.filter(r=>r.status!==200).length,h1_0:ok.filter(r=>r.h1Count===0).length,h1_multi:ok.filter(r=>r.h1Count>1).length,title_gt60:ok.filter(r=>r.titleLen>60).length,h1_multi_count:ok.filter(r=>r.h1Count>1).reduce((a,r)=>a+r.h1Count-1,0),productSchema:ok.filter(r=>r.hasProduct).length,seoResidue:ok.filter(r=>r.seoResidue>0).length,plasticResidue:ok.filter(r=>r.plasticResidue>0).length,brandMismatch:ok.filter(r=>r.brandMismatch).length};
console.log(JSON.stringify(s,null,2));
console.log('MISMATCH:'); ok.filter(r=>r.brandMismatch).slice(0,15).forEach(r=>console.log(r.url,'| slug='+r.slugBrands,'| h1='+r.h1Brands,'|',r.h1.slice(0,80)));
console.log('SEO_RESIDUE:'); ok.filter(r=>r.seoResidue>0).slice(0,10).forEach(r=>console.log(r.url,'| title=',r.title.slice(0,90)));
console.log('NON200:'); out.filter(r=>r.status!==200).slice(0,15).forEach(r=>console.log(r.status,r.url));
