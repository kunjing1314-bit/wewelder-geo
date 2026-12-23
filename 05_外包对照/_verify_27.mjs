import fs from 'node:fs';
const cand=JSON.parse(fs.readFileSync('02_主站止血/产品页全量一致性_20261201_候选.json','utf8'));
const pairs=new Set(['8->28','6->25','25->70','16->70','50->70','35->70']);
const list=cand.filter(c=>c.brandMismatch||pairs.has(`${c.onlyT}->${c.onlyH}`));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const out=[];
for(const c of list){
  await new Promise(r=>setTimeout(r,1200));
  const r=await fetch(c.url,{headers:{'user-agent':UA}}); const h=await r.text();
  const title=(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').trim();
  const h1=(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const desc=(h.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1]||'').trim();
  const sku=(h.match(/"sku"\s*:\s*"([^"]+)"/i)?.[1]||'');
  const slug=decodeURIComponent(c.url.split('/products/')[1].replace(/\.html$/,''));
  const brand=(slug.match(/^(Binzel|Trafimet|MEGAFLEX)/i)?.[1]||'').toLowerCase();
  const bMatch=s=>brand?s.toLowerCase().includes(brand):true;
  const urlSize=(slug.match(/M6x(6|8)mm/i)?.[1])||(slug.match(/Welding-Cable-(\d+)mm/i)?.[1])||'';
  const titleSize=(title.match(/M6x(6|8)mm/i)?.[1])||(title.match(/Cable (\d+)mm/i)?.[1])||'';
  const descSize=(desc.match(/M6x(6|8)mm/i)?.[1])||(desc.match(/Cable (\d+)mm/i)?.[1])||'';
  out.push({url:c.url,status:r.status,brand,urlSize,title,h1,desc,sku,titleHasBrand:bMatch(title),descHasBrand:bMatch(desc),h1HasBrand:bMatch(h1),urlSize,titleSize,descSize,titleCorrect:titleSize===urlSize,descCorrect:descSize===urlSize,h1Correct:(h1.match(/M6x(6|8)mm/i)?.[1]||h1.match(/Cable (\d+)mm/i)?.[1]||'')===urlSize});
}
fs.writeFileSync('02_主站止血/产品数据错配_27页核对_20261201.json',JSON.stringify(out,null,2),'utf8');
const sum={n:out.length,titleCorrect:out.filter(o=>o.titleCorrect).length,descCorrect:out.filter(o=>o.descCorrect).length,h1Correct:out.filter(o=>o.h1Correct).length,titleBrand:out.filter(o=>o.titleHasBrand).length,descBrand:out.filter(o=>o.descHasBrand).length,h1Brand:out.filter(o=>o.h1HasBrand).length};
console.log(JSON.stringify(sum));
for(const o of out) if(!o.titleCorrect||!o.descCorrect||o.h1Correct) console.log('CHECK',o.url,o.titleSize,o.descSize,o.h1Correct);
