import fs from 'node:fs';
const d=JSON.parse(fs.readFileSync('02_主站止血/GSC/GSC_125_实测_20261201.json','utf8'));
const sm=fs.readFileSync('02_主站止血/GSC/sitemap_20261201.xml','utf8');
const locs=new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].replace(/&amp;/g,'&')));
let inSm=0;for(const r of d) if(locs.has(r.url)) inSm++;
console.log('inSitemap',inSm,'of',d.length);
const prod=fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv','utf8').split(/\r?\n/).filter(Boolean);
function parse(s){const o=[];let c='',q=false;for(let i=0;i<s.length;i++){const ch=s[i];if(q){if(ch==='"'){if(s[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else{if(ch==='"')q=true;else if(ch===','){o.push(c);c=''}else c+=ch}}o.push(c);return o}
const h=parse(prod[0]);const ui=h.indexOf('url'),ti=h.indexOf('title');
const m=new Map();for(const l of prod.slice(1)){const a=parse(l);m.set(a[ui],a[ti])}
let dup=[];for(const r of d){const pt=m.get(r.url);if(pt&&r.title&&pt.trim()===r.title.trim())dup.push(r.url)}
console.log('duplicateTitleInProducts',dup.length);console.log(dup.slice(0,10).join('\n'));
const noDesc=d.filter(r=>r.status===200&&(!r.desc||r.desc.length<50));
console.log('shortDesc',noDesc.length);
const h1bad=d.filter(r=>r.status===200&&r.h1!==1);
console.log('h1Not1',h1bad.length,JSON.stringify(h1bad.slice(0,5).map(r=>({u:r.url,h1:r.h1,t:r.title}))));
