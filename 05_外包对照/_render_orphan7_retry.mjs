import fs from 'node:fs';
const slugs=['BND-Style-3','Tweco-Style-7','Binzel-Style-2','ESAB-PSF-Style-1','Kemppi-Style-1','Fronius-Style-6','Pana-Style-4'];
const rows=[];
for(const slug of slugs){
  const url='https://www.weiching-tech.com/category/'+slug+'.html';
  try{
    const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
    const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
    let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
    const call=(method,params={})=>new Promise((a,b)=>{const id=++s;p.set(id,{resolve:a,reject:b});ws.send(JSON.stringify({id,method,params}))});
    await new Promise(r=>setTimeout(r,12000));
    const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,desc:(document.querySelector('meta[name="description"]')||{}).content||'',h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),products:document.querySelectorAll('a[href*="/products/"]').length,body:document.body.innerText.slice(0,200)})`,returnByValue:true});
    rows.push({slug,url,...JSON.parse(r.result.value)});
    ws.close();await fetch('http://127.0.0.1:9223/json/close/'+t.id);
  }catch(e){rows.push({slug,url,error:String(e.message||e)});}
  console.log(slug,rows.at(-1).title||rows.at(-1).error,'|',(rows.at(-1).h1||[]).join('|'));
}
fs.writeFileSync('02_主站止血/孤儿分类7_渲染复核_20261201.json',JSON.stringify(rows,null,2),'utf8');
