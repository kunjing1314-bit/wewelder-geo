import fs from 'node:fs';
const lines = fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv','utf8').split(/\r?\n/).filter(Boolean);
const header = lines.shift().split(','); const idx=Object.fromEntries(header.map((h,i)=>[h,i]));
function parse(line){const cells=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}else if(c===','&&!q){cells.push(cur);cur=''}else cur+=c}cells.push(cur);return cells}
const rows=lines.map(parse).map(c=>({url:c[idx.url],title:c[idx.title],h1:c[idx.h1]}));
const FAM=['TMAX','MAXI','PLUS','MTG','MTW','GX','SBME','PSF','AT','AUT','EVO','MB','RF','A'];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const has=(txt,f)=>new RegExp('(^|[^A-Z0-9])'+esc(f)+'([^A-Z0-9]|$)','i').test(txt||'');
const out=[];
for(const r of rows){
 if(!/\/products\/.*(MIG|TIG|Plasma)-Torch/i.test(r.url)) continue;
 const m=r.url.match(/(?:MIG|TIG|Plasma)-Torch-(.+)\.html$/i); if(!m) continue;
 const slug=m[1].toUpperCase().replace(/-/g,' ');
 const sf=FAM.find(f=>has(slug,f)); if(!sf) continue;
 if(has(r.h1,sf)) continue;
 const hf=FAM.find(f=>has(r.h1,f)&&f!==sf);
 if(!hf) continue;
 out.push({url:r.url.replace('https://www.weiching-tech.com',''),slugFamily:sf,h1Family:hf,title:r.title,h1:r.h1});
}
fs.writeFileSync('02_主站止血/枪类产品页身份候选_20261201.csv','url,slugFamily,h1Family,title,h1\n'+out.map(o=>[o.url,o.slugFamily,o.h1Family,o.title,o.h1].map(x=>'"'+String(x||'').replace(/"/g,'""')+'"').join(',')).join('\n'),'utf8');
console.log('cross-family',out.length);
for(const o of out) console.log(o.url,'|',o.slugFamily,'=>',o.h1Family,'|',o.h1);
