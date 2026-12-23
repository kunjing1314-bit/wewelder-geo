import fs from 'node:fs';
const d=JSON.parse(fs.readFileSync('02_主站止血/GSC/GSC_125_实测_20261201.json','utf8'));
const lines=fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv','utf8').split(/\r?\n/).filter(Boolean);
function parse(s){const o=[];let c='',q=false;for(let i=0;i<s.length;i++){const ch=s[i];if(q){if(ch==='"'){if(s[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else{if(ch==='"')q=true;else if(ch===','){o.push(c);c=''}else c+=ch}}o.push(c);return o}
const h=parse(lines[0]);const ui=h.indexOf('url'),ti=h.indexOf('title');
const rows=lines.slice(1).map(l=>{const a=parse(l);return {url:a[ui],title:a[ti]}});
const freq=new Map();for(const r of rows){if(r.title)freq.set(r.title,(freq.get(r.title)||0)+1)}
let dups=[];for(const r of d){if(!r.title)continue;const n=freq.get(r.title)||0;if(n>1)dups.push({url:r.url,title:r.title,n})}
console.log('pagesWhoseTitleOccursMoreThanOnce',dups.length);
console.log(dups.slice(0,15));
const notSm=d.filter(r=>!fs.readFileSync('02_主站止血/GSC/sitemap_20261201.xml','utf8').includes(r.url.replace(/&/g,'&amp;')));
console.log('notInSitemap',JSON.stringify(notSm.map(r=>r.url)));
