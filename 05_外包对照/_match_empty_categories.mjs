import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const csv=fs.readFileSync(root+'/02_主站止血/产品页全量一致性_20261201.csv','utf8').replace(/^\uFEFF/,'');
const lines=csv.split(/\r?\n/).filter(Boolean);
function parse(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(c===','&&!q){out.push(cur);cur='';}else cur+=c;}out.push(cur);return out;}
const head=parse(lines[0]); const rows=lines.slice(1).map(l=>{const a=parse(l);const o={};head.forEach((h,i)=>o[h]=a[i]||'');return o;}).filter(r=>r.url);
const cats=[
 ['Anticollision-sensor',/anti-?collision|collision sensor/i],
 ['Assemble-Cable',/cable assembl|assembled cable|complete cable/i],
 ['Auto-Torch',/automatic welding torch|auto welding torch|robotic welding torch|robot torch/i],
 ['Clean-Station',/clean(ing)? station|torch clean|wire clean/i],
 ['Copper-Clad-Aluminum-CCA',/copper.?clad|\bcca\b|aluminum cable|aluminium cable/i],
 ['Flexible-coaxial-cable',/coaxial|coax/i],
 ['Flexible-Torch',/flexible torch|flexible neck|flex neck/i],
 ['Gas-Lens',/gas lens/i],
 ['Laser-Liner',/laser liner|laser welding wire|fiber liner/i],
 ['Laser-Parts',/laser (part|nozzle|lens|head|tip)/i],
 ['Lift-TIG',/lift tig|lift arc/i],
 ['Low-Temperature-Resistant',/low.?temperature|cold resistant|low.?temp/i],
 ['MIG-Assemble-Cable',/mig.*(cable assembl|assembled cable|complete cable)/i],
 ['SKS-Style',/\bsks\b/i],
 ['Spool-Gun',/spool gun|spool/i],
 ['TBi-Robo-RM',/tbi.*(robo|robot|\brm\b)|(robo|robot|\brm\b).*tbi/i],
 ['TIG-Assemble-Cable',/tig.*(cable assembl|assembled cable|complete cable)/i],
 ['TIG-Extension-Cable',/extension cable/i],
 ['Torch-Body',/torch body|torch bodies|gun body/i],
 ['WELDER',/welding machine|(?<!we)welder|welding equipment|inverter/i],
];
const out=[];
for(const [slug,re] of cats){
 const hits=rows.filter(r=>(r.title+' '+r.url).match(re));
 const uniq=[...new Map(hits.map(r=>[r.title.replace(/-[12]$/,''),r])).values()];
 out.push({slug,count:hits.length,unique:uniq.length,samples:uniq.slice(0,10).map(r=>r.title+' | '+r.url)});
 console.log(slug, hits.length, 'unique', uniq.length);
}
fs.writeFileSync(root+'/02_主站止血/空分类_产品关键词匹配_20261201.json',JSON.stringify(out,null,2),'utf8');
