import fs from 'node:fs';
const xml = fs.readFileSync('02_主站止血/GSC/sitemap_20261201.xml','utf8');
const urls = [...xml.matchAll(/<loc>(https:\/\/www\.weiching-tech\.com\/category\/[^<]+)<\/loc>/g)].map(m=>m[1]);
const out=[];let next=0;
async function one(url){
 try{
  const res=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'}});
  const html=await res.text();
  const set=new Set([...html.matchAll(/\/products\/([^"'\\/]+\.html)/g)].map(m=>m[1]));
  out.push({url:url.replace('https://www.weiching-tech.com',''),status:res.status,products:set.size});
 }catch(e){out.push({url:url.replace('https://www.weiching-tech.com',''),status:'ERR',products:-1,error:String(e?.message||e)})}
}
await Promise.all(Array.from({length:4},async()=>{while(true){const i=next++;if(i>=urls.length)break;await one(urls[i])}}));
out.sort((a,b)=>a.products-b.products);
fs.writeFileSync('02_主站止血/分类页产品数_99_20261201.csv','url,status,products\n'+out.map(o=>[o.url,o.status,o.products].join(',')).join('\n'),'utf8');
console.log('categories',out.length,'empty',out.filter(o=>o.products===0).length,'1-2',out.filter(o=>o.products>0&&o.products<=2).length);
for(const o of out.filter(o=>o.products<=2)) console.log(o.products,o.status,o.url);
