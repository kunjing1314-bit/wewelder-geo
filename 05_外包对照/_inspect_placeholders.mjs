import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const csv=fs.readFileSync(root+'/02_主站止血/产品页全量一致性_20261201.csv','utf8').replace(/^\uFEFF/,'');
const lines=csv.split(/\r?\n/).filter(Boolean);
function parse(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(c===','&&!q){out.push(cur);cur='';}else cur+=c;}out.push(cur);return out;}
const head=parse(lines[0]);const rows=lines.slice(1).map(l=>{const a=parse(l);const o={};head.forEach((h,i)=>o[h]=a[i]||'');return o;});
for(const r of rows) if(r.h1==='图错'||r.title==='403 forbidden') console.log(r.status+' | '+r.title+' | '+r.h1+' | '+r.url);
