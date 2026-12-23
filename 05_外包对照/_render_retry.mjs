import fs from 'node:fs';
const urls=['https://www.weiching-tech.com/category/AutRobotic.html','https://www.weiching-tech.com/category/Kemppi-Torch.html','https://www.weiching-tech.com/category/Binzel-Style-2.html'];
const out=[];
for(const url of urls){
  const t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result);}};
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++s;p.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  await new Promise(r=>setTimeout(r,7000));
  const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,url:location.href,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),h2:[...document.querySelectorAll('h2')].slice(0,10).map(x=>x.innerText.trim()),body:document.body.innerText.slice(0,500)})`,returnByValue:true,awaitPromise:true});
  out.push(JSON.parse(r.result.value)); ws.close(); try{await fetch('http://127.0.0.1:9223/json/close/'+t.id);}catch{}
}
fs.writeFileSync('02_主站止血/分类页渲染复核_2页_20261201.json',JSON.stringify(out,null,2),'utf8');
console.log(JSON.stringify(out,null,2));
