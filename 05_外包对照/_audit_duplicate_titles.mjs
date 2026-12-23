import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const csv=fs.readFileSync(root+'/02_主站止血/产品页全量一致性_20261201.csv','utf8').replace(/^\uFEFF/,'');
const lines=csv.split(/\r?\n/).filter(Boolean);
function parse(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(c===','&&!q){out.push(cur);cur='';}else cur+=c;}out.push(cur);return out;}
const head=parse(lines[0]); let rows=lines.slice(1).map(l=>{const a=parse(l);const o={};head.forEach((h,i)=>o[h]=a[i]||'');return o;}).filter(r=>r.url&&r.title&&r.status==='200'&&r.title!=='403 forbidden'&&r.h1!=='图错');
const norm=s=>s.toLowerCase().replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const byT=new Map(), byH=new Map();
for(const r of rows){const t=norm(r.title); if(!byT.has(t))byT.set(t,[]);byT.get(t).push(r.url); const h=norm(r.h1||''); if(h){if(!byH.has(h))byH.set(h,[]);byH.get(h).push(r.url);} }
const dupT=[...byT.entries()].filter(([k,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);
const dupH=[...byH.entries()].filter(([k,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);
const summary={products200:rows.length,uniqueTitles:byT.size,dupTitleGroups:dupT.length,dupTitleUrls:dupT.reduce((n,x)=>n+x[1].length,0),maxTitleGroup:dupT[0]?.[1].length||0,uniqueH1:byH.size,dupH1Groups:dupH.length,dupH1Urls:dupH.reduce((n,x)=>n+x[1].length,0),maxH1Group:dupH[0]?.[1].length||0};
console.log(JSON.stringify(summary,null,2));
console.log('\nTOP TITLE DUP'); for(const [k,v] of dupT.slice(0,15)) console.log(v.length+' | '+k.slice(0,110)+' | '+v[0]);
console.log('\nTOP H1 DUP'); for(const [k,v] of dupH.slice(0,10)) console.log(v.length+' | '+k.slice(0,110)+' | '+v[0]);
fs.writeFileSync(root+'/02_主站止血/产品标题重复_20261201.json',JSON.stringify({summary,dupT:dupT.slice(0,100),dupH:dupH.slice(0,100)},null,2),'utf8');
