import fs from 'node:fs';
const csv = fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv','utf8').split(/\r?\n/).filter(Boolean);
const header = csv.shift().split(',');
const idx = Object.fromEntries(header.map((h,i)=>[h,i]));
function parse(line){const cells=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}else if(c===','&&!q){cells.push(cur);cur=''}else cur+=c}cells.push(cur);return cells}
const rows = csv.map(parse).map(c=>({url:c[idx.url],title:c[idx.title],h1:c[idx.h1]}));
const FAM = ['TMAX','MAXI','PLUS','MTG','MTW','GX','SBME','PSF','AT','AUT','A','RF','MB','EVO','LINC','MDX','OTC','ATTC','TBI','P500A','P200A','M25','24KD','36KD','401D','501D','240D'];
const known = [...FAM].sort((a,b)=>b.length-a.length);
function slugModel(u){
 const m = u.match(/\/products\/(?:.+-)?(?:MIG|TIG|Plasma)-Torch-(.+)\.html$/i);
 let s = m?m[1]:'';
 if(!s){const m2=u.match(/\/products\/(?:.+-)?Torch-(.+)\.html$/i);s=m2?m2[1]:''}
 return s.replace(/-?\d+$/,'').replace(/-/g,' ').trim();
}
function h1Model(h){
 const up=(h||'').toUpperCase();
 for(const f of known){const re=new RegExp('(^|[^A-Z0-9])'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^A-Z0-9]|$)');if(re.test(up))return f}
 const tok=up.match(/[A-Z]+[A-Z0-9]*/);return tok?tok[0]:'';
}
const out=[];
for(const r of rows){
 if(!/\/products\/.*(MIG|TIG|Plasma)-Torch/i.test(r.url)) continue;
 const sm=slugModel(r.url); const hm=h1Model(r.h1); if(!sm||!hm) continue;
 const sb=sm.toUpperCase().split(' ')[0].replace(/-?\d+$/,''); const hb=hm.replace(/-?\d+$/,'');
 if(sb!==hb && !sb.startsWith(hb) && !hb.startsWith(sb)) out.push({url:r.url.replace('https://www.weiching-tech.com',''),slugModel:sm,h1Model:hm,title:r.title,h1:r.h1});
}
fs.writeFileSync('02_主站止血/枪类产品页身份候选_20261201.csv','url,slugModel,h1Model,title,h1\n'+out.map(o=>[o.url,o.slugModel,o.h1Model,o.title,o.h1].map(x=>'"'+String(x||'').replace(/"/g,'""')+'"').join(',')).join('\n'),'utf8');
console.log('torch mismatch candidates',out.length);
for(const o of out.slice(0,40)) console.log(o.url,'|',o.slugModel,'=>',o.h1Model,'|',o.h1);
