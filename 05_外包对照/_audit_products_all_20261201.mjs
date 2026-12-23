import fs from 'node:fs';
const xml = fs.readFileSync('02_主站止血/GSC/sitemap_20261201.xml','utf8');
const all = [...new Set([...xml.matchAll(/<loc>(https:\/\/www\.weiching-tech\.com\/products\/[^<]+)<\/loc>/g)].map(m=>m[1]))];
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const BRANDS=['Binzel','Tweco','Fronius','Panasonic','ESAB','Kemppi','OTC','Miller','Bernard','Lincoln','TBI','Mechafin','Sumig','Abicor','Oximig','Trafimet','Weldcraft','Tregaskiss'];
const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
const outPath='02_主站止血/产品页全量一致性_20261201.csv';
fs.writeFileSync(outPath,'\uFEFFidx,url,status,titleLen,h1Count,title,h1,brandMismatch,slugBrands,h1Brands,numMismatch,onlyTitle,onlyH1\n','utf8');
let idx=0,next=0,ok=0,bad=0,h1z=0,h1m=0,tlong=0,bm=0,nm=0,errs=0;
const cand=[];
function nums(s){return [...String(s).matchAll(/(\d+(?:\.\d+)?)\s*mm/gi)].map(m=>m[1]);}
async function one(u){
  const my=idx++;
  const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),20000);
  try{
    const r=await fetch(u,{headers:{'user-agent':UA,'accept-encoding':'gzip, deflate, br'},signal:ctl.signal});
    const html=await r.text();
    const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').replace(/\s+/g,' ').trim();
    const h1s=[...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>m[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
    const h1=h1s.join(' | ');
    const slug=decodeURIComponent(u.split('/products/')[1].replace(/\.html$/,''));
    const bs=BRANDS.filter(b=>slug.toLowerCase().includes(b.toLowerCase()));
    const bh=BRANDS.filter(b=>h1.toLowerCase().includes(b.toLowerCase()));
    const brandMismatch=bs.length&&bh.length&&!bs.some(b=>bh.includes(b));
    const nt=nums(title), nh=nums(h1);
    const onlyT=nt.filter(x=>!nh.includes(x)), onlyH=nh.filter(x=>!nt.includes(x));
    // 尺寸差异只有在两边都至少有一个 mm 数字时才判断；同组多数字时取“唯一差异”避免 14 vs 14x67 误报
    const numMismatch=(nt.length&&nh.length&&(onlyT.length||onlyH.length));
    if(r.status===200){ ok++; if(!h1s.length)h1z++; if(h1s.length>1)h1m++; if(title.length>60)tlong++; if(brandMismatch)bm++; if(numMismatch)nm++; } else bad++;
    if(brandMismatch||numMismatch) cand.push({idx:my,url:u,status:r.status,title,h1,brandMismatch,numMismatch,onlyT:onlyT.join('|'),onlyH:onlyH.join('|')});
    fs.appendFileSync(outPath,[my,u,r.status,title.length,h1s.length,title,h1,brandMismatch,bs.join('+'),bh.join('+'),numMismatch,onlyT.join('|'),onlyH.join('|')].map(esc).join(',')+'\n','utf8');
  }catch(e){ errs++; fs.appendFileSync(outPath,[my,u,'ERR','','','','',false,'','',false,'',''].map(esc).join(',')+'\n','utf8'); }
  finally{ clearTimeout(t); }
}
const t0=Date.now();
await Promise.all(Array.from({length:16},async()=>{ while(true){ const i=next++; if(i>=all.length) break; await one(all[i]); if((next%200)===0) console.error(`progress ${next}/${all.length} ok=${ok} err=${errs} ${((Date.now()-t0)/1000).toFixed(0)}s`); } }));
const summary={total:all.length,ok,bad,h1_0:h1z,h1_multi:h1m,title_gt60:tlong,brandMismatch:bm,numMismatch:nm,errors:errs,seconds:((Date.now()-t0)/1000).toFixed(0)};
fs.writeFileSync('02_主站止血/产品页全量一致性_20261201_summary.json',JSON.stringify(summary,null,2),'utf8');
fs.writeFileSync('02_主站止血/产品页全量一致性_20261201_候选.json',JSON.stringify(cand,null,2),'utf8');
console.log(JSON.stringify(summary,null,2));
console.log('CAND',cand.length);
