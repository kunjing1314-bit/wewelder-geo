import fs from 'node:fs';
const root='C:/Users/Administrator/Desktop/SEO&GEO';
const probe=JSON.parse(fs.readFileSync(root+'/02_主站止血/GSC/index_125_probe_20261201.json','utf8'));
const urls=[];
for(const raw of probe.rows){
  const m=String(raw).match(/https:\/\/www\.weiching-tech\.com\/[^\s\u4e00-\u9fff\ue000-\uf8ff]+/);
  if(m) urls.push(m[0]);
}
const unique=[...new Set(urls)];
console.log('rows',probe.rows.length,'parsed',urls.length,'unique',unique.length);
fs.writeFileSync(root+'/02_主站止血/GSC/GSC_125_URLs_20261201.json',JSON.stringify(unique,null,2),'utf8');
fs.writeFileSync(root+'/02_主站止血/GSC/GSC_125_URLs_20261201.txt',unique.join('\n'),'utf8');
