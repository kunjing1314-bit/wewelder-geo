import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const csv=fs.readFileSync(root+'/02_主站止血/产品页全量一致性_20261201.csv','utf8').replace(/^\uFEFF/,'');
const lines=csv.split(/\r?\n/).filter(Boolean);
function parse(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(c===','&&!q){out.push(cur);cur='';}else cur+=c;}out.push(cur);return out;}
const head=parse(lines[0]); const rows=lines.slice(1).map(l=>{const a=parse(l);const o={};head.forEach((h,i)=>o[h]=a[i]||'');return o;}).filter(r=>r.url&&r.status==='200'&&r.title!=='403 forbidden');
const cjk=rows.filter(r=>/[\u4e00-\u9fff]/.test(r.title+' '+r.h1));
const placeholders=rows.filter(r=>/lorem ipsum|placeholder|test product|sample product|new page|新页面|测试|待定|未命名|无标题|图错/i.test(r.title+' '+r.h1));
const norm=s=>s.toLowerCase().replace(/&amp;/g,'&').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
const stop=new Set('the for and with style mig mag torch torches welding welder welders consumable consumables part parts replacement replacement oem od o dm mm pcs pc kit set air cooled water cooled co2 aluminum aluminium steel brass copper'.split(' '));
function toks(s){return norm(s).split(' ').filter(x=>x.length>1&&!stop.has(x));}
const scored=rows.map(r=>{const a=new Set(toks(r.title)), b=new Set(toks(r.h1||''));const inter=[...a].filter(x=>b.has(x)).length;const union=new Set([...a,...b]).size;return {...r,sim:union?inter/union:0, t:a.size, h:b.size};});
const low=scored.filter(r=>r.t>=2&&r.h>=1&&r.sim<0.25).sort((x,y)=>x.sim-y.sim);
const summary={valid:rows.length,cjk:cjk.length,placeholders:placeholders.length,lowSim:low.length};
console.log(JSON.stringify(summary,null,2));
console.log('\nCJK'); cjk.slice(0,20).forEach(r=>console.log(r.url,'||',r.title,'||',r.h1));
console.log('\nPLACEHOLDER'); placeholders.slice(0,30).forEach(r=>console.log(r.url,'||',r.title,'||',r.h1));
console.log('\nLOW SIM'); low.slice(0,60).forEach(r=>console.log(r.sim.toFixed(2),'|',r.url,'\n   T:',r.title,'\n   H:',r.h1));
const out=[{url:'url',title:'title',h1:'h1',sim:'sim'},...low.slice(0,200).map(r=>({url:r.url,title:r.title,h1:r.h1,sim:r.sim.toFixed(3)}))];
const esc=x=>'"'+String(x).replace(/"/g,'""')+'"';const hh=Object.keys(out[0]);
fs.writeFileSync(root+'/02_主站止血/产品H1标题低相似_20261201.csv','\uFEFF'+[hh.map(esc).join(',')].concat(out.slice(1).map(r=>hh.map(h=>esc(r[h])).join(','))).join('\r\n'),'utf8');
fs.writeFileSync(root+'/02_主站止血/产品H1标题低相似_20261201.json',JSON.stringify({summary,cjk,placeholders,low:low.slice(0,200)},null,2),'utf8');
