import fs from 'node:fs';
const slugs=['CascadeItem6a4914d4ead2','BND-Style-3','Tweco-Style-7','Binzel-Style-2','ESAB-PSF-Style-1','Kemppi-Style-1','Fronius-Style-6','Pana-Style-4','AutRobotic','Coaxial-Cable'];
const counts=Object.fromEntries(fs.readFileSync('02_主站止血/分类页产品数_99_20261201.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>{const [u,,c]=l.split(',');return [u,Number(c)]}));
const rows=[];
for(const s of slugs){
  const url='https://www.weiching-tech.com/category/'+s+'.html';
  try{
    const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36'}});
    const h=await r.text();
    const title=(h.match(/<title>([^<]*)<\/title>/i)||[])[1]||'';
    const desc=(h.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)||[])[1]||'';
    const h1=(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)||[])[1]||'';
    rows.push({slug:s,url,status:r.status,count:counts['/category/'+s+'.html']??null,title:title.trim(),desc:desc.trim().slice(0,160),rawH1:h1.replace(/<[^>]+>/g,'').trim()});
  }catch(e){rows.push({slug:s,url,error:String(e.message||e)});}
}
fs.writeFileSync('02_主站止血/孤儿分类10_页面信息_20261201.json',JSON.stringify(rows,null,2),'utf8');
console.log(rows.map(r=>`${r.slug}\t${r.status}\t${r.count}\t${r.title}`).join('\n'));
