import fs from 'node:fs';
const urls=[
 'https://www.weiching-tech.com/',
 'https://www.weiching-tech.com/category/ESAB-Style-3.html',
 'https://www.weiching-tech.com/category/Tweco-Style-7.html',
 'https://www.weiching-tech.com/support.html'
];
const out=[];
for(const url of urls){
  const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
  let s=0; const p=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result);}};
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++s;p.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  await new Promise(r=>setTimeout(r,7000));
  const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,url:location.href,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),h2:[...document.querySelectorAll('h2')].slice(0,5).map(x=>x.innerText.trim()),desc:(document.querySelector('meta[name=description]')||{}).content||'',bodyLen:document.body.innerText.length})`,returnByValue:true,awaitPromise:true});
  out.push(JSON.parse(r.result.value));
  ws.close(); try{ await fetch('http://127.0.0.1:9223/json/close/'+t.id); }catch{}
}
fs.writeFileSync('02_主站止血/渲染后H1核对_20261201.json',JSON.stringify(out,null,2),'utf8');
for(const o of out) console.log(o.url, 'h1='+o.h1.length, JSON.stringify(o.h1.slice(0,6)), 'body='+o.bodyLen);
