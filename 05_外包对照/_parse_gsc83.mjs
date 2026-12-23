import fs from 'node:fs';
const root='02_主站止血/GSC';
const probe=JSON.parse(fs.readFileSync(root+'/index_83_probe_20261201.json','utf8'));
const urls=[];
for(const raw of probe.rows){
  const m=String(raw).match(/https?:\/\/(?:www\.)?weiching-tech\.com\/[^\s\u4e00-\u9fff\ue000-\uf8ff]*/);
  if(m) urls.push(m[0]);
}
const uniq=[...new Set(urls)];
const cat={queryProducts:0,queryNews:0,queryOther:0,path:0};
for(const u of uniq){const p=new URL(u).search;if(p.includes('products_'))cat.queryProducts++;else if(p.includes('news_'))cat.queryNews++;else if(p)cat.queryOther++;else cat.path++}
console.log('rows',probe.rows.length,'parsed',urls.length,'unique',uniq.length,JSON.stringify(cat));
fs.writeFileSync(root+'/GSC_83_URLs_20261201.json',JSON.stringify(uniq,null,2),'utf8');
fs.writeFileSync(root+'/GSC_83_URLs_20261201.txt',uniq.join('\n'),'utf8');
const nonQuery=uniq.filter(u=>!new URL(u).search);
console.log('nonQuery',nonQuery.length);console.log(nonQuery.join('\n'));
