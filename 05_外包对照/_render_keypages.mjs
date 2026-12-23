import fs from 'node:fs';
const urls=[
 'https://www.weiching-tech.com/',
 'https://www.weiching-tech.com/about-us.html',
 'https://www.weiching-tech.com/news.html',
 'https://www.weiching-tech.com/support.html',
 'https://www.weiching-tech.com/site-page/01d1abea68454369.html',
 'https://www.weiching-tech.com/site-page/0ef20e3b81c64b34.html',
 'https://www.weiching-tech.com/site-page/2e20a3b504a74b56.html',
 'https://www.weiching-tech.com/site-page/4245a3eeb3014900.html'
];
const out=[];
for(const url of urls){
  let t; try{
    t=await (await fetch('http://127.0.0.1:9223/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
    const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
    let s=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){const q=p.get(m.id);p.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result);}};
    const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++s;p.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
    await new Promise(r=>setTimeout(r,7000));
    const r=await call('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,url:location.href,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),h2:[...document.querySelectorAll('h2')].slice(0,5).map(x=>x.innerText.trim()),bodyLen:document.body.innerText.length})`,returnByValue:true,awaitPromise:true});
    out.push({requested:url,status:'ok',...JSON.parse(r.result.value)}); ws.close();
  }catch(e){out.push({requested:url,status:'ERR',error:String(e?.message||e)});}finally{if(t){try{await fetch('http://127.0.0.1:9223/json/close/'+t.id);}catch{}}}
}
fs.writeFileSync('02_主站止血/关键页渲染后H1_20261201.json',JSON.stringify(out,null,2),'utf8');
console.log(JSON.stringify(out.map(o=>({requested:o.requested,url:o.url,title:o.title,h1:o.h1,bodyLen:o.bodyLen})),null,2));
