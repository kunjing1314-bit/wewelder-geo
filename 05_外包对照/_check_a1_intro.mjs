import fs from 'node:fs';
const lines=fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv','utf8').split(/\r?\n/).filter(Boolean);
const header=lines.shift().split(',');const idx=Object.fromEntries(header.map((h,i)=>[h,i]));
function parse(line){const cells=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}else if(c===','&&!q){cells.push(cur);cur=''}else cur+=c}cells.push(cur);return cells}
const rows=lines.map(parse).map(c=>({url:c[idx.url],title:c[idx.title],h1:c[idx.h1]}));
const targets=rows.filter(r=>/Binzel-Style-M6x[68]mm|MEGAFLEX-Welding-Cable/.test(r.url));
const out=[];let next=0;
async function one(r){
 let t;
 try{
  const slug=r.url.replace('https://www.weiching-tech.com/products/','');
  t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(r.url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
  let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
  const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
  await new Promise(x=>setTimeout(x,6000));
  const rr=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),text:document.body.innerText.slice(0,12000)})`,returnByValue:true});
  const v=JSON.parse(rr.result.value);const text=v.text||'';
  const intro=(text.split(/Product Introduction:?/i)[1]||'').replace(/\s+/g,' ').slice(0,220);
  const expected=(slug.match(/M6x(6|8)mm-(\d\d)mm/)||[]); const isCable=/MEGAFLEX-Welding-Cable-(\d+)mm/.test(slug); const cableMm=slug.match(/MEGAFLEX-Welding-Cable-(\d+)mm/)?.[1];
  let ok=false;
  if(expected.length){const mm=(parseInt(expected[2],10)/10).toFixed(1);ok=new RegExp('M6x'+expected[1]+'mm\\s*'+mm.replace('.', '\\.')+'mm','i').test(intro)}
  else if(isCable){ok=new RegExp('MEGAFLEX[^.]{0,40}'+cableMm+'mm','i').test(intro)}
  out.push({slug,title:v.title,h1:v.h1.join(' | '),intro,ok});
  ws.close();
 }catch(e){out.push({slug:r.url,error:String(e?.message||e),ok:false})}
 finally{if(t){try{await fetch('http://127.0.0.1:9223/json/close/'+t.id)}catch{}}}
}
await Promise.all(Array.from({length:4},async()=>{while(true){const i=next++;if(i>=targets.length)break;await one(targets[i])}}));
fs.writeFileSync('02_主站止血/A1_21页正文Introduction核对_20261201.json',JSON.stringify(out,null,2),'utf8');
console.log('checked',out.length,'ok',out.filter(x=>x.ok).length,'bad',out.filter(x=>!x.ok).length);
for(const o of out.filter(x=>!x.ok)) console.log('BAD',o.slug,'|',o.h1,'|',o.intro?.slice(0,160)||o.error);
