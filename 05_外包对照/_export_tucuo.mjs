import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const csv=fs.readFileSync(root+'/02_主站止血/产品页全量一致性_20261201.csv','utf8').replace(/^\uFEFF/,'');
const lines=csv.split(/\r?\n/).filter(Boolean);
function parse(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(c===','&&!q){out.push(cur);cur='';}else cur+=c;}out.push(cur);return out;}
const head=parse(lines[0]); const rows=lines.slice(1).map(l=>{const a=parse(l);const o={};head.forEach((h,i)=>o[h]=a[i]||'');return o;}).filter(r=>r.url);
const bad=rows.filter(r=>r.h1==='图错'&&r.status==='200');
const out=[{title:'当前 title',h1:'当前 H1',status:'HTTP',url:'URL',建议:'把平台“商品名称”改成当前 title 主体'}].concat(bad.map(r=>({title:r.title,h1:r.h1,status:r.status,url:r.url,建议:'把平台“商品名称”改成当前 title 主体'})));
const esc=x=>'"'+String(x).replace(/"/g,'""')+'"';
const header=['title','h1','status','url','建议'];
fs.writeFileSync(root+'/02_主站止血/图错H1_13页_20261201.csv','\uFEFF'+[header.map(esc).join(',')].concat(out.slice(1).map(r=>header.map(h=>esc(r[h])).join(','))).join('\r\n'),'utf8');
fs.writeFileSync(root+'/02_主站止血/图错H1_13页_20261201.json',JSON.stringify(bad,null,2),'utf8');
console.log('COUNT',bad.length);
console.log(bad.map(r=>r.title+' | '+r.url).join('\n'));
