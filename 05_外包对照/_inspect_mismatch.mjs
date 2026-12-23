import fs from 'node:fs';
const urls=[
'https://www.weiching-tech.com/products/Trafimet-Style-MIG-Torch-TMAX-3.html',
'https://www.weiching-tech.com/products/Trafimet-Style-MIG-Torch-TMAX.html',
'https://www.weiching-tech.com/products/Trafimet-Style-MIG-Torch-MAXI.html',
'https://www.weiching-tech.com/products/Trafimet-Style-MIG-Torch-PLUS.html',
'https://www.weiching-tech.com/products/Binzel-Style-MIG-Torch-A-2.html',
'https://www.weiching-tech.com/products/Binzel-Style-MIG-Torch-AT-4.html',
'https://www.weiching-tech.com/products/Binzel-Style-M6x6mm-10mm-Contact-Tips.html',
'https://www.weiching-tech.com/products/MEGAFLEX-Welding-Cable-25mm.html'
];
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const uniq=a=>[...new Set(a)];
const out=[];
for(const u of urls){
  await new Promise(r=>setTimeout(r,1500));
  const r=await fetch(u,{headers:{'user-agent':UA}}); const h=await r.text();
  const title=(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').trim();
  const h1=(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const desc=(h.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1]||'').trim();
  const skus=uniq([...h.matchAll(/"sku"\s*:\s*"([^"]{2,40})"/gi)].map(m=>m[1])).slice(0,8);
  const pnames=uniq([...h.matchAll(/"productName"\s*:\s*"([^"]{2,120})"/gi)].map(m=>m[1])).slice(0,5);
  const models=uniq([...h.matchAll(/"model"\s*:\s*"([^"]{2,60})"/gi)].map(m=>m[1])).slice(0,5);
  const names=uniq([...h.matchAll(/"name"\s*:\s*"([^"]{2,120})"/gi)].map(m=>m[1])).slice(0,6);
  const spec=(h.match(/"productSpecAttr"\s*:\s*"([\s\S]{0,300}?)"/i)?.[1]||'').replace(/\\u003c[^>]*\\u003e/g,' ').slice(0,200);
  out.push({url:u,status:r.status,title,h1,desc,skus,pnames,models,names,spec});
  console.log('OK',u,skus.join('|'));
}
fs.writeFileSync('02_主站止血/产品数据错配_正文核对_20261201.json',JSON.stringify(out,null,2),'utf8');
