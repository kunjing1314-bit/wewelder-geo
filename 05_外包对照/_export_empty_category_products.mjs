import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const csv=fs.readFileSync(root+'/02_主站止血/产品页全量一致性_20261201.csv','utf8').replace(/^\uFEFF/,'');
const lines=csv.split(/\r?\n/).filter(Boolean);
function parse(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(c===','&&!q){out.push(cur);cur='';}else cur+=c;}out.push(cur);return out;}
const head=parse(lines[0]); const rows=lines.slice(1).map(l=>{const a=parse(l);const o={};head.forEach((h,i)=>o[h]=a[i]||'');return o;}).filter(r=>r.url);
const cats=[
 ['Gas-Lens',/gas lens/i],
 ['Torch-Body',/torch body|torch bodies|gun body/i],
 ['Spool-Gun',/spool gun|spool/i],
 ['Flexible-Torch',/flexible torch|flexible neck|flex neck/i],
 ['TIG-Extension-Cable',/extension cable/i],
 ['Anticollision-sensor',/anti-?collision|collision sensor/i],
 ['Assemble-Cable',/cable assembl|assembled cable|complete cable/i],
 ['SKS-Style',/\bsks\b/i],
];
const out=[]; const seen=new Set();
for(const [slug,re] of cats){
 const hits=rows.filter(r=>(r.title+' '+r.url).match(re));
 const uniq=[...new Map(hits.map(r=>[r.title.replace(/-[12]$/,''),r])).values()];
 for(const r of uniq){const k=slug+'|'+r.url;if(seen.has(k))continue;seen.add(k);out.push({category:slug,title:r.title,url:r.url});}
 console.log(slug, uniq.length);
}
const header=['category','title','url'];
const esc=x=>'"'+String(x).replace(/"/g,'""')+'"';
const body=[header.map(esc).join(',')].concat(out.map(r=>header.map(h=>esc(r[h])).join(','))).join('\r\n');
fs.writeFileSync(root+'/02_主站止血/空分类_挂产品清单_20261201.csv','\uFEFF'+body,'utf8');
fs.writeFileSync(root+'/02_主站止血/空分类_挂产品清单_20261201.json',JSON.stringify(out,null,2),'utf8');
console.log('TOTAL',out.length);
